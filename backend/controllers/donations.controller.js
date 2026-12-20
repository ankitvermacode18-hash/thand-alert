import { ApiError, asyncHandler, ok } from '../utils/http.js';
import { maskName, maskPhone, validateDonationPayload } from '../utils/validators.js';
import { DONATION_STATUSES, store } from '../services/store.js';

export const createDonation = asyncHandler(async (req, res) => {
  const { valid, errors, value } = validateDonationPayload(req.body);
  if (!valid) throw new ApiError(400, 'Please fix the highlighted fields and try again.', errors);
  const record = await store.createDonation(value);
  ok(res, { donation: record }, 201);
});

export const listDonations = asyncHandler(async (req, res) => {
  const status = String(req.query.status || '').toLowerCase();
  let donations = await store.listDonations();
  if (status) {
    if (!DONATION_STATUSES.includes(status)) throw new ApiError(400, 'Unknown donation status filter.');
    donations = donations.filter((d) => d.status === status);
  }
  ok(res, { donations });
});

export const recentDonations = asyncHandler(async (req, res) => {
  const donations = (await store.listDonations()).slice(0, 6).map((d) => ({
    id: `${d.id.slice(0, 3)}••••`,
    donor: maskName(d.donorName),
    phone: maskPhone(d.phone),
    city: d.city,
    area: d.area,
    blankets: d.blankets,
    status: d.status,
    demo: Boolean(d.demo),
    createdAt: d.createdAt,
  }));
  ok(res, { donations });
});

export const updateDonationStatus = asyncHandler(async (req, res) => {
  const status = String(req.body?.status || '').toLowerCase();
  if (!DONATION_STATUSES.includes(status)) {
    throw new ApiError(400, 'Status must be one of: pledged, collected, distributed.');
  }
  const record = await store.updateDonationStatus(req.params.id, status);
  ok(res, { donation: record });
});
