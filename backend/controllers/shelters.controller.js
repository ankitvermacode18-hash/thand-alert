import { asyncHandler, ok } from '../utils/http.js';
import { cleanText } from '../utils/validators.js';
import { getShelterSummary, getShelters } from '../data/shelters.js';

export const listShelters = asyncHandler(async (req, res) => {
  const q = cleanText(req.query.q, 60).toLowerCase();
  const availableOnly = String(req.query.availableOnly) === 'true';
  const openOnly = String(req.query.openOnly) === 'true';

  let shelters = getShelters();
  if (q) {
    shelters = shelters.filter((s) =>
      [s.name, s.area, s.address, ...(s.facilities || [])].join(' ').toLowerCase().includes(q)
    );
  }
  if (availableOnly) shelters = shelters.filter((s) => s.availableBeds > 0);
  if (openOnly) shelters = shelters.filter((s) => s.isOpenNow);

  ok(res, {
    city: 'Prayagraj',
    shelters,
    summary: getShelterSummary(),
    meta: {
      demo: true,
      verified: false,
      disclaimer:
        'All shelter records shown here are demonstration records for Prayagraj. They are not verified operational shelters. Names, contacts, bed counts and schedules are illustrative — confirm with local authorities before travelling.',
      contactNote: 'Demo contact numbers are not monitored and will not connect to a real shelter.',
    },
    generatedAt: new Date().toISOString(),
  });
});
