import { ApiError, asyncHandler, ok } from '../utils/http.js';
import { validateRequestPayload } from '../utils/validators.js';
import { REQUEST_STATUSES, store } from '../services/store.js';

export const createRequest = asyncHandler(async (req, res) => {
  const { valid, errors, value } = validateRequestPayload(req.body);
  if (!valid) throw new ApiError(400, 'Please fix the highlighted fields and try again.', errors);
  const record = await store.createRequest(value);
  ok(res, { request: record }, 201);
});

export const trackRequest = asyncHandler(async (req, res) => {
  const record = await store.getRequest(req.params.id);
  if (!record) {
    throw new ApiError(404, 'No request was found with that tracking ID. Check the ID and try again.');
  }
  ok(res, { request: store.getPublicRequestView(record), storage: store.mode === 'dynamodb' ? 'Amazon DynamoDB' : 'Demo database' });
});

export const listRequests = asyncHandler(async (req, res) => {
  const status = String(req.query.status || '').toLowerCase();
  let requests = await store.listRequests();
  if (status) {
    if (!REQUEST_STATUSES.includes(status)) throw new ApiError(400, 'Unknown request status filter.');
    requests = requests.filter((r) => r.status === status);
  }
  ok(res, { requests });
});

export const updateRequestStatus = asyncHandler(async (req, res) => {
  const status = String(req.body?.status || '').toLowerCase();
  if (!REQUEST_STATUSES.includes(status)) {
    throw new ApiError(400, 'Status must be one of: pending, approved, fulfilled.');
  }
  const record = await store.updateRequestStatus(req.params.id, status);
  ok(res, { request: record });
});
