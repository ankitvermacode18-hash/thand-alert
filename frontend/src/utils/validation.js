export function normalizePhone(value) {
  let digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function isValidPhone(value) {
  return Boolean(normalizePhone(value));
}

export function validateRequestForm(values) {
  const errors = {};
  const name = String(values.fullName || '').trim();
  const area = String(values.area || '').trim();
  const blankets = Number(values.blankets);

  if (name.length < 2) errors.fullName = 'Please enter your full name (2–80 characters).';
  else if (name.length > 80) errors.fullName = 'Name must be 80 characters or fewer.';
  if (!normalizePhone(values.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  if (!values.city) errors.city = 'Please select a city.';
  if (area.length < 4) errors.area = 'Please enter your area or address (at least 4 characters).';
  else if (area.length > 200) errors.area = 'Area or address must be 200 characters or fewer.';
  if (!Number.isInteger(blankets) || blankets < 1 || blankets > 20) {
    errors.blankets = 'Enter a whole number between 1 and 20.';
  }
  if (String(values.notes || '').length > 400) errors.notes = 'Additional information must be 400 characters or fewer.';
  return errors;
}

export function validateDonationForm(values) {
  const errors = {};
  const name = String(values.donorName || '').trim();
  const area = String(values.area || '').trim();
  const blankets = Number(values.blankets);

  if (name.length < 2) errors.donorName = 'Please enter the donor name (2–80 characters).';
  else if (name.length > 80) errors.donorName = 'Name must be 80 characters or fewer.';
  if (!normalizePhone(values.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  if (!values.city) errors.city = 'Please select a city.';
  if (area.length < 4) errors.area = 'Please enter your area (at least 4 characters).';
  else if (area.length > 200) errors.area = 'Area must be 200 characters or fewer.';
  if (!Number.isInteger(blankets) || blankets < 1 || blankets > 100) {
    errors.blankets = 'Enter a whole number between 1 and 100.';
  }
  if (!values.pickupWindow) errors.pickupWindow = 'Please choose a pickup availability window.';
  if (String(values.notes || '').length > 400) errors.notes = 'Notes must be 400 characters or fewer.';
  return errors;
}

export function validateSubscribeForm(values) {
  const errors = {};
  const name = String(values.name || '').trim();
  if (name.length > 60) errors.name = 'Name must be 60 characters or fewer.';
  if (!normalizePhone(values.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6–9.';
  if (!['hi', 'en'].includes(values.language)) errors.language = 'Please choose a preferred language.';
  if (values.consent !== true) errors.consent = 'Please tick the consent box so we can send you alerts.';
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function validateField(validator, values, field) {
  const errors = validator(values);
  return errors[field] || '';
}
