/**
 * End-to-end API smoke test. Runs against an isolated temporary data file
 * with AWS forced into demo mode, so it never touches real data or AWS.
 * Usage: node scripts/smoke-test.js
 */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const tmpFile = path.join(os.tmpdir(), `thandalert-smoke-${Date.now()}.json`);
process.env.DATA_FILE = tmpFile;
process.env.NODE_ENV = 'test';
process.env.AWS_MODE = 'demo';
process.env.SEED_DEMO_DATA = 'true';

const { createApp } = await import('../app.js');
const { store } = await import('../services/store.js');
await store.init();

const server = createApp().listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}/api`;

let passed = 0;
let failed = 0;

function check(name, condition, extra = '') {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${name} ${extra}`);
  }
}

async function call(method, route, body) {
  const res = await fetch(`${base}${route}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* ignore */
  }
  return { status: res.status, json };
}

try {
  console.log('\nThandAlert API smoke test\n');

  const health = await call('GET', '/health');
  check('health returns ok', health.status === 200 && health.json?.data?.status === 'ok');
  check('health reports file storage in demo', health.json?.data?.storage === 'file');

  const dash = await call('GET', '/dashboard?city=prayagraj');
  const dashData = dash.json?.data;
  check('dashboard returns city + weather', dash.status === 200 && typeof dashData?.weather?.temperature === 'number');
  check('dashboard labels weather source', ['live', 'demo'].includes(dashData?.source));
  check('dashboard risk level valid', ['low', 'moderate', 'high', 'severe'].includes(dashData?.risk?.level));
  check('dashboard has recommendations', Array.isArray(dashData?.risk?.recommendations) && dashData.risk.recommendations.length > 2);
  check('dashboard includes stats', typeof dashData?.stats?.requests?.pending === 'number');

  const shelters = await call('GET', '/shelters');
  const sData = shelters.json?.data;
  check('shelters returns 18 demo records', sData?.shelters?.length === 18 && sData?.meta?.demo === true);
  check('shelters are never marked verified', sData?.shelters?.every((s) => s.verified === false && s.demo === true));
  const filtered = await call('GET', '/shelters?q=katra&availableOnly=true');
  check('shelter search + availability filter works', filtered.json?.data?.shelters?.every((s) => s.availableBeds > 0) && filtered.json.data.shelters.length < 18);

  const badReq = await call('POST', '/requests', { fullName: 'A', phone: '12345', city: 'atlantis', area: 'x', blankets: 99 });
  check('invalid request returns 400 with field errors', badReq.status === 400 && Boolean(badReq.json?.error?.fields?.phone));

  const newReq = await call('POST', '/requests', {
    fullName: 'Test User',
    phone: '9876543210',
    city: 'prayagraj',
    area: 'Civil Lines, near bus stand',
    blankets: 2,
    notes: 'Smoke test request',
  });
  const reqId = newReq.json?.data?.request?.id;
  check('valid request creates tracking ID', newReq.status === 201 && /^TA-[A-Z0-9]{6}$/.test(reqId || ''));
  check('new request is pending and not demo', newReq.json?.data?.request?.status === 'pending' && newReq.json.data.request.demo === false);

  const tracked = await call('GET', `/requests/${reqId}`);
  check('tracking returns masked phone', tracked.status === 200 && tracked.json?.data?.request?.phone === '+91 ••••••3210');
  check('tracking does not leak full phone', !JSON.stringify(tracked.json).includes('9876543210'));

  const missing = await call('GET', '/requests/TA-NOPE00');
  check('unknown tracking ID returns 404', missing.status === 404);

  const approve = await call('PATCH', `/requests/${reqId}/status`, { status: 'approved' });
  check('request can move pending -> approved', approve.status === 200 && approve.json?.data?.request?.status === 'approved');
  const fulfill = await call('PATCH', `/requests/${reqId}/status`, { status: 'fulfilled' });
  check('request can move approved -> fulfilled', fulfill.status === 200 && fulfill.json?.data?.request?.status === 'fulfilled');
  check('request timeline has three entries', fulfill.json?.data?.request?.timeline?.length === 3);
  const invalidTransition = await call('PATCH', `/requests/${reqId}/status`, { status: 'approved' });
  check('invalid transition rejected', invalidTransition.status === 400);

  const badDon = await call('POST', '/donations', { donorName: '', phone: '123', blankets: 0 });
  check('invalid donation returns 400 with fields', badDon.status === 400 && Boolean(badDon.json?.error?.fields?.donorName));

  const newDon = await call('POST', '/donations', {
    donorName: 'Test Donor',
    phone: '+91 91234 56789',
    city: 'prayagraj',
    area: 'Katra',
    blankets: 4,
    pickupWindow: 'Evening (4 – 8 PM)',
    notes: '',
  });
  const donId = newDon.json?.data?.donation?.id;
  check('valid donation creates donation ID', newDon.status === 201 && /^DN-[A-Z0-9]{6}$/.test(donId || ''));
  check('donation normalizes phone to +91', newDon.json?.data?.donation?.phone === '+919123456789');
  const collect = await call('PATCH', `/donations/${donId}/status`, { status: 'collected' });
  check('donation can move pledged -> collected', collect.status === 200 && collect.json?.data?.donation?.status === 'collected');
  const distribute = await call('PATCH', `/donations/${donId}/status`, { status: 'distributed' });
  check('donation can move collected -> distributed', distribute.status === 200 && distribute.json?.data?.donation?.status === 'distributed');
  const badDonTransition = await call('PATCH', `/donations/${donId}/status`, { status: 'collected' });
  check('invalid donation transition rejected', badDonTransition.status === 400);

  const recent = await call('GET', '/donations/recent');
  check('recent donations are masked', recent.status === 200 && !JSON.stringify(recent.json).includes('9123456789'));

  const sample = await call('GET', '/alerts/sample?language=hi');
  check('sample alert is Hindi and demo-labelled', sample.status === 200 && /[\u0900-\u097F]/.test(sample.json?.data?.message || '') && /demo/i.test(sample.json?.data?.disclaimer || ''));

  const noConsent = await call('POST', '/alerts/subscribe', { phone: '9000012345', language: 'hi', consent: false });
  check('subscribe without consent rejected', noConsent.status === 400 && Boolean(noConsent.json?.error?.fields?.consent));

  const sub = await call('POST', '/alerts/subscribe', { name: 'Smoke Tester', phone: '9000012345', language: 'hi', consent: true });
  const token = sub.json?.data?.confirmation?.token;
  check('demo subscribe returns pending confirmation token', sub.status === 201 && sub.json?.data?.status === 'pending' && Boolean(token));
  check('demo confirmation is labelled demo', sub.json?.data?.confirmation?.mode === 'demo');
  const confirmed = await call('POST', `/alerts/confirm/${token}`);
  check('demo confirm activates subscription', confirmed.status === 200 && confirmed.json?.data?.status === 'active' && confirmed.json.data.demo === true);
  const tokenReuse = await call('POST', `/alerts/confirm/${token}`);
  check('confirmation token cannot be reused', tokenReuse.status === 404);
  const again = await call('POST', '/alerts/subscribe', { name: 'Smoke Tester', phone: '9000012345', language: 'hi', consent: true });
  check('duplicate subscribe reports alreadySubscribed', again.status === 200 && again.json?.data?.alreadySubscribed === true);
  const unsub = await call('POST', '/alerts/unsubscribe', { phone: '9000012345' });
  check('unsubscribe works', unsub.status === 200 && unsub.json?.data?.unsubscribed === true);
  const unsubAgain = await call('POST', '/alerts/unsubscribe', { phone: '9000012345' });
  check('unsubscribe is idempotent', unsubAgain.status === 200 && unsubAgain.json?.data?.alreadyUnsubscribed === true);
  const unsubMissing = await call('POST', '/alerts/unsubscribe', { phone: '9000099999' });
  check('unsubscribe unknown number returns 404', unsubMissing.status === 404);

  const hiAlert = await call('POST', '/assistant', { language: 'hi', topic: 'general' });
  const hiData = hiAlert.json?.data;
  check('assistant returns Hindi offline alert', hiAlert.status === 200 && /[\u0900-\u097F]/.test(hiData?.text || ''));
  check('assistant labels its source', hiData?.source === 'offline' && /offline/i.test(hiData?.sourceLabel || ''));
  check('assistant includes 112 guidance', (hiData?.text || '').includes('112'));
  const enAlert = await call('POST', '/assistant', { language: 'en', topic: 'elderly' });
  check('assistant returns English elderly alert', enAlert.status === 200 && /elderly/i.test(enAlert.json?.data?.text || ''));
  const badAssistant = await call('POST', '/assistant', { language: 'fr', topic: 'general' });
  check('assistant validates language/topic', badAssistant.status === 400);

  const speech = await call('POST', '/assistant/speech', { text: hiData?.text || '', language: 'hi' });
  check('speech reports browser fallback in demo', speech.status === 200 && speech.json?.data?.available === false && speech.json.data.engine === 'browser');

  const overview = await call('GET', '/volunteer/overview');
  check('volunteer overview returns requests, donations, activity', overview.status === 200 && Array.isArray(overview.json?.data?.requests) && Array.isArray(overview.json?.data?.donations) && Array.isArray(overview.json?.data?.activities));
  check('volunteer overview counts updated', overview.json?.data?.counts?.requests?.fulfilled >= 3 && overview.json?.data?.counts?.donations?.distributed >= 3);

  const notFound = await call('GET', '/nope');
  check('unknown route returns JSON 404', notFound.status === 404 && notFound.json?.ok === false);

  const badJsonRes = await fetch(`${base}/requests`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad json' });
  check('malformed JSON returns 400', badJsonRes.status === 400);
} catch (err) {
  failed += 1;
  console.error('Smoke test crashed:', err);
} finally {
  server.close();
  await fs.rm(tmpFile, { force: true });
  await fs.rm(`${tmpFile}.tmp`, { force: true });
}

console.log(`\nResult: ${passed} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
