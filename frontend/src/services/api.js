export const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export function apiUrl(path) {
  return `${API_BASE}${path}`;
}

export class ApiError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields || {};
  }
}

async function request(path, { method = 'GET', body, timeout = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  let res;
  try {
    res = await fetch(apiUrl(path), {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err?.name === 'AbortError') {
      throw new ApiError('The request timed out. Please check your connection and try again.', 0);
    }
    throw new ApiError(
      'Could not reach the ThandAlert server. Make sure the backend is running, then try again.',
      0
    );
  }
  clearTimeout(timer);

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok || !payload || payload.ok === false) {
    const message =
      payload?.error?.message || `The server could not complete this request (HTTP ${res.status}).`;
    throw new ApiError(message, res.status, payload?.error?.fields);
  }
  return payload.data;
}

export const api = {
  get: (path, opts) => request(path, opts),
  post: (path, body, opts) => request(path, { method: 'POST', body, ...opts }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),

  health: () => request('/health', { timeout: 8000 }),
  cities: () => request('/cities'),
  dashboard: (city) => request(`/dashboard?city=${encodeURIComponent(city || 'prayagraj')}`),
  stats: () => request('/stats'),
  shelters: () => request('/shelters'),

  createRequest: (payload) => request('/requests', { method: 'POST', body: payload }),
  trackRequest: (id) => request(`/requests/${encodeURIComponent(id)}`),
  createDonation: (payload) => request('/donations', { method: 'POST', body: payload }),
  recentDonations: () => request('/donations/recent'),

  updateRequestStatus: (id, status) =>
    request(`/requests/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } }),
  updateDonationStatus: (id, status) =>
    request(`/donations/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } }),
  volunteerOverview: () => request('/volunteer/overview'),

  generateAlert: (language, topic) =>
    request('/assistant', { method: 'POST', body: { language, topic }, timeout: 25000 }),
  speakAlert: (text, language) =>
    request('/assistant/speech', { method: 'POST', body: { text, language }, timeout: 30000 }),

  sampleAlert: (language) => request(`/alerts/sample?language=${language}`),
  subscribe: (payload) => request('/alerts/subscribe', { method: 'POST', body: payload }),
  confirmSubscription: (token) =>
    request(`/alerts/confirm/${encodeURIComponent(token)}`, { method: 'POST', body: {} }),
  unsubscribe: (phone) => request('/alerts/unsubscribe', { method: 'POST', body: { phone } }),
};
