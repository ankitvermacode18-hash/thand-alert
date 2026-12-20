export const CITY_KEYS = ['prayagraj', 'lucknow', 'kanpur', 'varanasi', 'delhi', 'agra', 'gorakhpur', 'noida'];

export const CITY_LABELS = {
  prayagraj: 'Prayagraj',
  lucknow: 'Lucknow',
  kanpur: 'Kanpur',
  varanasi: 'Varanasi',
  delhi: 'Delhi',
  agra: 'Agra',
  gorakhpur: 'Gorakhpur',
  noida: 'Noida',
};

export function cleanText(value, max = 200) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function cleanMultiline(value, max = 500) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, max);
}

export function normalizePhone(value) {
  let digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

export function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `+91 ••••••${digits.slice(-4)}`;
}

export function maskName(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Anonymous';
  const first = parts[0];
  const rest = parts.slice(1).map((p) => `${p[0].toUpperCase()}.`).join(' ');
  return rest ? `${first} ${rest}` : first;
}

function parsePositiveInt(value, min, max) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

export function validateCity(value) {
  const key = String(value || '').trim().toLowerCase();
  return CITY_KEYS.includes(key) ? key : null;
}

export function validateRequestPayload(body = {}) {
  const errors = {};
  const name = cleanText(body.fullName, 80);
  const phone = normalizePhone(body.phone);
  const city = validateCity(body.city);
  const area = cleanText(body.area, 200);
  const blankets = parsePositiveInt(body.blankets, 1, 20);
  const notes = cleanMultiline(body.notes, 400);

  if (name.length < 2) errors.fullName = 'Please enter your full name (2–80 characters).';
  if (!phone) errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  if (!city) errors.city = 'Please select a valid city.';
  if (area.length < 4) errors.area = 'Please enter your area or address (at least 4 characters).';
  if (blankets === null) errors.blankets = 'Number of blankets must be a whole number between 1 and 20.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { name, phone, city, area, blankets, notes },
  };
}

export const PICKUP_WINDOWS = [
  'Morning (8 AM – 12 PM)',
  'Afternoon (12 – 4 PM)',
  'Evening (4 – 8 PM)',
  'Any time',
];

export function validateDonationPayload(body = {}) {
  const errors = {};
  const donorName = cleanText(body.donorName, 80);
  const phone = normalizePhone(body.phone);
  const city = validateCity(body.city);
  const area = cleanText(body.area, 200);
  const blankets = parsePositiveInt(body.blankets, 1, 100);
  const pickupWindow = cleanText(body.pickupWindow, 40);
  const notes = cleanMultiline(body.notes, 400);

  if (donorName.length < 2) errors.donorName = 'Please enter the donor name (2–80 characters).';
  if (!phone) errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  if (!city) errors.city = 'Please select a valid city.';
  if (area.length < 4) errors.area = 'Please enter your area (at least 4 characters).';
  if (blankets === null) errors.blankets = 'Number of blankets must be a whole number between 1 and 100.';
  if (!PICKUP_WINDOWS.includes(pickupWindow)) errors.pickupWindow = 'Please choose a pickup availability window.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { donorName, phone, city, area, blankets, pickupWindow, notes },
  };
}

export function validateSubscribePayload(body = {}) {
  const errors = {};
  const name = cleanText(body.name, 60);
  const phone = normalizePhone(body.phone);
  const language = ['hi', 'en'].includes(body.language) ? body.language : null;
  const consent = body.consent === true;

  if (!phone) errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  if (!language) errors.language = 'Please choose a preferred language.';
  if (!consent) errors.consent = 'Consent is required before we can subscribe you to alerts.';

  return { valid: Object.keys(errors).length === 0, errors, value: { name, phone, language, consent } };
}

export function validateAssistantPayload(body = {}) {
  const errors = {};
  const language = ['hi', 'en'].includes(body.language) ? body.language : null;
  const topic = ['general', 'elderly', 'night', 'children'].includes(body.topic) ? body.topic : null;
  if (!language) errors.language = 'Language must be "hi" or "en".';
  if (!topic) errors.topic = 'Topic must be one of: general, elderly, night, children.';
  return { valid: Object.keys(errors).length === 0, errors, value: { language, topic } };
}
