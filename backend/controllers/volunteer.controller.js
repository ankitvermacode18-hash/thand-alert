import { asyncHandler, ok } from '../utils/http.js';
import { store } from '../services/store.js';
import { getShelterSummary } from '../data/shelters.js';

export const getOverview = asyncHandler(async (req, res) => {
  const [requests, donations, activities, counts] = await Promise.all([
    store.listRequests(),
    store.listDonations(),
    store.listActivities(30),
    store.counts(),
  ]);
  ok(res, {
    requests,
    donations,
    activities,
    counts: {
      ...counts,
      shelters: getShelterSummary(),
    },
    generatedAt: new Date().toISOString(),
    pilot: {
      note: 'Pilot coordination view — no sign-in is required in this demo. Add Amazon Cognito authentication for production deployment.',
    },
  });
});
