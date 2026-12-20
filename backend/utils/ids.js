import crypto from 'node:crypto';

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomCode(length = 6) {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  }
  return out;
}

export function newTrackingId(prefix = 'TA') {
  return `${prefix}-${randomCode(6)}`;
}

export function newId() {
  return crypto.randomUUID();
}

export function newToken() {
  return crypto.randomBytes(16).toString('hex');
}
