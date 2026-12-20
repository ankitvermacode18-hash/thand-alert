import { asyncHandler, ok } from '../utils/http.js';
import { getWeather, listCities } from '../services/weather.js';
import { getShelterSummary } from '../data/shelters.js';
import { store } from '../services/store.js';

export const getCities = (req, res) => ok(res, { cities: listCities() });

export const getDashboard = asyncHandler(async (req, res) => {
  const [weather, counts] = await Promise.all([getWeather(req.query.city), store.counts()]);
  ok(res, {
    ...weather,
    stats: {
      ...counts,
      shelters: getShelterSummary(),
    },
    generatedAt: new Date().toISOString(),
  });
});

export const getStats = asyncHandler(async (req, res) => {
  const counts = await store.counts();
  ok(res, {
    ...counts,
    shelters: getShelterSummary(),
    generatedAt: new Date().toISOString(),
  });
});
