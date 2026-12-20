import { config } from '../config/index.js';
import { ApiError, asyncHandler, ok } from '../utils/http.js';
import { store } from '../services/store.js';
import { getMapTile, mapsProvider } from '../services/maps.js';
import { isSnsConfigured } from '../services/sns.js';

function serviceLabels() {
  const demo = config.aws.mode === 'demo';
  return {
    weather:
      config.weather.mode === 'demo'
        ? 'Demo weather dataset (live weather disabled)'
        : 'Open-Meteo live weather with labelled demo fallback',
    bedrock: demo
      ? 'Offline safety library (demo mode)'
      : `Amazon Bedrock (${config.aws.bedrockModelId}) with offline fallback`,
    polly: demo ? 'Browser voice fallback (demo mode)' : 'Amazon Polly with browser voice fallback',
    sns: isSnsConfigured() ? 'Amazon SNS SMS' : 'Simulated SMS (demo)',
    storage: store.mode === 'dynamodb' ? `Amazon DynamoDB (${config.aws.region})` : 'Local JSON file (pilot demo)',
    maps:
      mapsProvider() === 'amazon-location'
        ? 'Amazon Location Service tiles (proxied by backend, no keys in browser)'
        : 'OpenStreetMap tiles via Leaflet',
  };
}

export const getHealth = asyncHandler(async (req, res) => {
  const provider = mapsProvider();
  ok(res, {
    status: 'ok',
    time: new Date().toISOString(),
    environment: config.nodeEnv,
    awsMode: config.aws.mode,
    storage: store.mode === 'dynamodb' ? 'dynamodb' : 'file',
    services: serviceLabels(),
    maps: {
      provider,
      tileUrlTemplate:
        provider === 'amazon-location'
          ? '/api/maps/tiles/{z}/{x}/{y}'
          : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution:
        provider === 'amazon-location'
          ? '© OpenStreetMap contributors · Tiles via Amazon Location Service'
          : '© OpenStreetMap contributors',
      maxZoom: 19,
    },
    disclaimer:
      'Service labels are derived from the running backend configuration. Demo fallbacks are always labelled in the interface.',
  });
});

export const getMapTileHandler = asyncHandler(async (req, res) => {
  const { z, x, y } = req.params;
  if (![z, x, y].every((v) => /^\d+$/.test(String(v)))) {
    throw new ApiError(400, 'Invalid tile coordinates.');
  }
  if (mapsProvider() !== 'amazon-location') {
    throw new ApiError(404, 'Amazon Location Service tiles are not enabled on this server.');
  }
  try {
    const { buffer, contentType } = await getMapTile(z, x, y);
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(buffer);
  } catch (err) {
    console.warn('[maps] Tile request failed:', err.message);
    throw new ApiError(502, 'Could not load the map tile from Amazon Location Service.');
  }
});
