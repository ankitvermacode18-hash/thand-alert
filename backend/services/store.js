import fs from 'node:fs/promises';
import path from 'node:path';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { config } from '../config/index.js';
import { buildSeedData } from './seed.js';
import { newId, newTrackingId } from '../utils/ids.js';
import { ApiError } from '../utils/http.js';
import { maskName, maskPhone } from '../utils/validators.js';

const isDynamo = config.storage.mode === 'dynamodb';
const T = config.aws.tables;
const MAX_ACTIVITIES = 80;

export const REQUEST_STATUSES = ['pending', 'approved', 'fulfilled'];
export const DONATION_STATUSES = ['pledged', 'collected', 'distributed'];

const REQUEST_TRANSITIONS = {
  pending: ['approved'],
  approved: ['fulfilled'],
  fulfilled: [],
};

const DONATION_TRANSITIONS = {
  pledged: ['collected'],
  collected: ['distributed'],
  distributed: [],
};

/* ------------------------------------------------------------------ */
/* DynamoDB helpers                                                    */
/* ------------------------------------------------------------------ */

let docClient = null;
function ddb() {
  if (!docClient) {
    const base = new DynamoDBClient({ region: config.aws.region });
    docClient = DynamoDBDocumentClient.from(base, {
      marshallOptions: { removeUndefinedValues: true },
    });
  }
  return docClient;
}

async function scanAll(tableName) {
  const items = [];
  let ExclusiveStartKey;
  do {
    const res = await ddb().send(new ScanCommand({ TableName: tableName, ExclusiveStartKey }));
    items.push(...(res.Items || []));
    ExclusiveStartKey = res.LastEvaluatedKey;
  } while (ExclusiveStartKey);
  return items;
}

async function ddbPut(tableName, item) {
  await ddb().send(new PutCommand({ TableName: tableName, Item: item }));
  return item;
}

async function ddbGet(tableName, key) {
  const res = await ddb().send(new GetCommand({ TableName: tableName, Key: key }));
  return res.Item || null;
}

/* ------------------------------------------------------------------ */
/* File-based demo store                                               */
/* ------------------------------------------------------------------ */

let memory = null;
let writeChain = Promise.resolve();
let lockChain = Promise.resolve();

function withLock(fn) {
  const run = lockChain.then(fn, fn);
  lockChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function persist() {
  writeChain = writeChain
    .then(async () => {
      const dir = path.dirname(config.storage.filePath);
      await fs.mkdir(dir, { recursive: true });
      const tmp = `${config.storage.filePath}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(memory, null, 2), 'utf8');
      await fs.rename(tmp, config.storage.filePath);
    })
    .catch((err) => {
      console.error('[store] Failed to persist demo store:', err.message);
    });
  return writeChain;
}

async function loadFileStore() {
  if (memory) return memory;
  try {
    const raw = await fs.readFile(config.storage.filePath, 'utf8');
    memory = JSON.parse(raw);
    memory.requests ||= [];
    memory.donations ||= [];
    memory.subscriptions ||= [];
    memory.activities ||= [];
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('[store] Could not read demo store, starting fresh:', err.message);
    }
    memory = { requests: [], donations: [], subscriptions: [], activities: [], seeded: false };
  }
  const empty = memory.requests.length === 0 && memory.donations.length === 0;
  if (!memory.seeded && empty && config.storage.seedDemoData) {
    const seed = buildSeedData();
    memory.requests = seed.requests;
    memory.donations = seed.donations;
    memory.subscriptions = seed.subscriptions;
    memory.activities = seed.activities;
  }
  memory.seeded = true;
  await persist();
  return memory;
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function blankLabel(n) {
  return `${n} blanket${n === 1 ? '' : 's'}`;
}

function activityForRequestCreated(req) {
  return {
    type: 'request_created',
    message: `New blanket request from ${req.area.split(',')[0]} (${blankLabel(req.blankets)})`,
    demo: Boolean(req.demo),
  };
}

function activityForDonationCreated(don) {
  return {
    type: 'donation_created',
    message: `${maskName(don.donorName)} pledged ${blankLabel(don.blankets)} in ${don.area.split(',')[0]}`,
    demo: Boolean(don.demo),
  };
}

function activityForStatusChange(kind, record, status) {
  if (kind === 'request') {
    if (status === 'approved') {
      return {
        type: 'request_approved',
        message: `${maskName(record.name)}’s request approved (${blankLabel(record.blankets)})`,
        demo: Boolean(record.demo),
      };
    }
    return {
      type: 'request_fulfilled',
      message: `${maskName(record.name)}’s request fulfilled (${blankLabel(record.blankets)})`,
      demo: Boolean(record.demo),
    };
  }
  if (status === 'collected') {
    return {
      type: 'donation_collected',
      message: `${maskName(record.donorName)}’s ${blankLabel(record.blankets)} collected by volunteer`,
      demo: Boolean(record.demo),
    };
  }
  return {
    type: 'donation_distributed',
    message: `${maskName(record.donorName)}’s ${blankLabel(record.blankets)} distributed`,
    demo: Boolean(record.demo),
  };
}

function makeActivity(entry) {
  return {
    id: newId(),
    at: new Date().toISOString(),
    demo: false,
    ...entry,
  };
}

function publicRequestView(req) {
  return {
    id: req.id,
    name: maskName(req.name),
    phone: maskPhone(req.phone),
    city: req.city,
    area: req.area,
    blankets: req.blankets,
    notes: req.notes,
    status: req.status,
    demo: Boolean(req.demo),
    createdAt: req.createdAt,
    updatedAt: req.updatedAt,
    timeline: req.timeline || [],
  };
}

/* ------------------------------------------------------------------ */
/* Store API                                                           */
/* ------------------------------------------------------------------ */

export const store = {
  mode: isDynamo ? 'dynamodb' : 'file',

  async init() {
    if (!isDynamo) await loadFileStore();
  },

  /* ---------------- requests ---------------- */

  async listRequests() {
    if (isDynamo) {
      const items = await scanAll(T.requests);
      return items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    }
    const db = await loadFileStore();
    return [...db.requests].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  },

  async getRequest(id) {
    const key = String(id || '').trim().toUpperCase();
    if (!key) return null;
    if (isDynamo) return ddbGet(T.requests, { id: key });
    const db = await loadFileStore();
    return db.requests.find((r) => r.id === key) || null;
  },

  getPublicRequestView: publicRequestView,

  async createRequest(input) {
    return withLock(async () => {
      const now = new Date().toISOString();
      let record;
      if (isDynamo) {
        record = {
          id: newTrackingId('TA'),
          ...input,
          status: 'pending',
          demo: false,
          createdAt: now,
          updatedAt: now,
          timeline: [{ status: 'pending', at: now, note: 'Request received. A volunteer will review it.' }],
        };
        await ddbPut(T.requests, record);
        await ddbPut(T.activities, makeActivity(activityForRequestCreated(record)));
        return record;
      }
      const db = await loadFileStore();
      let id = newTrackingId('TA');
      for (let i = 0; i < 6 && db.requests.some((r) => r.id === id); i += 1) id = newTrackingId('TA');
      record = {
        id,
        ...input,
        status: 'pending',
        demo: false,
        createdAt: now,
        updatedAt: now,
        timeline: [{ status: 'pending', at: now, note: 'Request received. A volunteer will review it.' }],
      };
      db.requests.push(record);
      db.activities.unshift(makeActivity(activityForRequestCreated(record)));
      db.activities = db.activities.slice(0, MAX_ACTIVITIES);
      await persist();
      return record;
    });
  },

  async updateRequestStatus(id, nextStatus) {
    return withLock(async () => {
      const record = await this.getRequest(id);
      if (!record) throw new ApiError(404, 'Request not found.');
      const allowed = REQUEST_TRANSITIONS[record.status] || [];
      if (!allowed.includes(nextStatus)) {
        throw new ApiError(400, `A request in "${record.status}" status cannot be marked "${nextStatus}".`);
      }
      const now = new Date().toISOString();
      const note =
        nextStatus === 'approved'
          ? 'Approved for distribution by volunteer.'
          : 'Blankets delivered. Request fulfilled.';
      const updated = {
        ...record,
        status: nextStatus,
        updatedAt: now,
        timeline: [...(record.timeline || []), { status: nextStatus, at: now, note }],
      };
      const activity = makeActivity(activityForStatusChange('request', updated, nextStatus));
      if (isDynamo) {
        await ddbPut(T.requests, updated);
        await ddbPut(T.activities, activity);
        return updated;
      }
      const db = await loadFileStore();
      const idx = db.requests.findIndex((r) => r.id === record.id);
      db.requests[idx] = updated;
      db.activities.unshift(activity);
      db.activities = db.activities.slice(0, MAX_ACTIVITIES);
      await persist();
      return updated;
    });
  },

  /* ---------------- donations ---------------- */

  async listDonations() {
    if (isDynamo) {
      const items = await scanAll(T.donations);
      return items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    }
    const db = await loadFileStore();
    return [...db.donations].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  },

  async getDonation(id) {
    const key = String(id || '').trim().toUpperCase();
    if (!key) return null;
    if (isDynamo) return ddbGet(T.donations, { id: key });
    const db = await loadFileStore();
    return db.donations.find((d) => d.id === key) || null;
  },

  async createDonation(input) {
    return withLock(async () => {
      const now = new Date().toISOString();
      if (isDynamo) {
        const record = {
          id: newTrackingId('DN'),
          ...input,
          status: 'pledged',
          demo: false,
          createdAt: now,
          updatedAt: now,
          timeline: [{ status: 'pledged', at: now, note: 'Donation pledged. A volunteer will coordinate pickup.' }],
        };
        await ddbPut(T.donations, record);
        await ddbPut(T.activities, makeActivity(activityForDonationCreated(record)));
        return record;
      }
      const db = await loadFileStore();
      let id = newTrackingId('DN');
      for (let i = 0; i < 6 && db.donations.some((d) => d.id === id); i += 1) id = newTrackingId('DN');
      const record = {
        id,
        ...input,
        status: 'pledged',
        demo: false,
        createdAt: now,
        updatedAt: now,
        timeline: [{ status: 'pledged', at: now, note: 'Donation pledged. A volunteer will coordinate pickup.' }],
      };
      db.donations.push(record);
      db.activities.unshift(makeActivity(activityForDonationCreated(record)));
      db.activities = db.activities.slice(0, MAX_ACTIVITIES);
      await persist();
      return record;
    });
  },

  async updateDonationStatus(id, nextStatus) {
    return withLock(async () => {
      const record = await this.getDonation(id);
      if (!record) throw new ApiError(404, 'Donation not found.');
      const allowed = DONATION_TRANSITIONS[record.status] || [];
      if (!allowed.includes(nextStatus)) {
        throw new ApiError(400, `A donation in "${record.status}" status cannot be marked "${nextStatus}".`);
      }
      const now = new Date().toISOString();
      const note =
        nextStatus === 'collected'
          ? 'Blankets collected by volunteer.'
          : 'Blankets distributed to people in need.';
      const updated = {
        ...record,
        status: nextStatus,
        updatedAt: now,
        timeline: [...(record.timeline || []), { status: nextStatus, at: now, note }],
      };
      const activity = makeActivity(activityForStatusChange('donation', updated, nextStatus));
      if (isDynamo) {
        await ddbPut(T.donations, updated);
        await ddbPut(T.activities, activity);
        return updated;
      }
      const db = await loadFileStore();
      const idx = db.donations.findIndex((d) => d.id === record.id);
      db.donations[idx] = updated;
      db.activities.unshift(activity);
      db.activities = db.activities.slice(0, MAX_ACTIVITIES);
      await persist();
      return updated;
    });
  },

  /* ---------------- subscriptions ---------------- */

  async getSubscription(phone) {
    if (isDynamo) return ddbGet(T.subscriptions, { phone });
    const db = await loadFileStore();
    return db.subscriptions.find((s) => s.phone === phone) || null;
  },

  async saveSubscription(sub) {
    return withLock(async () => {
      if (isDynamo) return ddbPut(T.subscriptions, sub);
      const db = await loadFileStore();
      const idx = db.subscriptions.findIndex((s) => s.phone === sub.phone);
      if (idx >= 0) db.subscriptions[idx] = sub;
      else db.subscriptions.push(sub);
      await persist();
      return sub;
    });
  },

  async listSubscriptions() {
    if (isDynamo) return scanAll(T.subscriptions);
    const db = await loadFileStore();
    return [...db.subscriptions];
  },

  /* ---------------- activities ---------------- */

  async listActivities(limit = 30) {
    if (isDynamo) {
      const items = await scanAll(T.activities);
      return items.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, limit);
    }
    const db = await loadFileStore();
    return [...db.activities]
      .sort((a, b) => String(b.at).localeCompare(String(a.at)))
      .slice(0, limit);
  },

  /* ---------------- aggregates ---------------- */

  async counts() {
    const [requests, donations, subscriptions] = await Promise.all([
      this.listRequests(),
      this.listDonations(),
      this.listSubscriptions(),
    ]);
    const sum = (arr) => arr.reduce((acc, item) => acc + (Number(item.blankets) || 0), 0);
    return {
      requests: {
        total: requests.length,
        pending: requests.filter((r) => r.status === 'pending').length,
        approved: requests.filter((r) => r.status === 'approved').length,
        fulfilled: requests.filter((r) => r.status === 'fulfilled').length,
        blanketsRequested: sum(requests),
        blanketsPending: sum(requests.filter((r) => r.status === 'pending' || r.status === 'approved')),
      },
      donations: {
        total: donations.length,
        pledged: donations.filter((d) => d.status === 'pledged').length,
        collected: donations.filter((d) => d.status === 'collected').length,
        distributed: donations.filter((d) => d.status === 'distributed').length,
        blanketsPledged: sum(donations),
        blanketsAvailable: sum(donations.filter((d) => d.status === 'pledged' || d.status === 'collected')),
        blanketsDistributed: sum(donations.filter((d) => d.status === 'distributed')),
      },
      alerts: {
        activeSubscribers: subscriptions.filter((s) => s.status === 'active').length,
        pendingConfirmations: subscriptions.filter((s) => s.status === 'pending').length,
      },
    };
  },
};
