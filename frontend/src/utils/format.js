const IST = 'Asia/Kolkata';

export function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value) || 0);
}

function toDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatTime(value) {
  const d = toDate(value);
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function formatDate(value) {
  const d = toDate(value);
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTime(value) {
  const d = toDate(value);
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST,
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function formatHour(value) {
  const d = toDate(value);
  if (!d) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST,
    hour: 'numeric',
    hour12: true,
  }).format(d);
}

export function timeAgo(value) {
  const d = toDate(value);
  if (!d) return '';
  const diff = Math.max(0, Date.now() - d.getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDate(d);
}

export function formatTemperature(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `${Math.round(n)}°`;
}

export function formatTempPrecise(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `${n.toFixed(1)}°C`;
}

export function pluralize(count, singular, plural) {
  return `${formatNumber(count)} ${Number(count) === 1 ? singular : plural || `${singular}s`}`;
}

export const STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  fulfilled: 'Fulfilled',
  pledged: 'Pledged',
  collected: 'Collected',
  distributed: 'Distributed',
};

export const STATUS_TONES = {
  pending: 'amber',
  approved: 'blue',
  fulfilled: 'emerald',
  pledged: 'cyan',
  collected: 'blue',
  distributed: 'emerald',
};

export const REQUEST_STATUS_STEPS = [
  { id: 'pending', title: 'Request received', description: 'A volunteer reviews your request.' },
  { id: 'approved', title: 'Approved for distribution', description: 'Blankets are being arranged for you.' },
  { id: 'fulfilled', title: 'Blankets delivered', description: 'Your request has been fulfilled.' },
];

export const DONATION_STATUS_STEPS = [
  { id: 'pledged', title: 'Pledge received', description: 'A volunteer will coordinate pickup.' },
  { id: 'collected', title: 'Collected', description: 'Blankets picked up by a volunteer.' },
  { id: 'distributed', title: 'Distributed', description: 'Blankets handed to people in need.' },
];
