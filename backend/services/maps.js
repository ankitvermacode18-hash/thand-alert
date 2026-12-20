import { config } from '../config/index.js';

export function mapsProvider() {
  return config.aws.maps.provider === 'amazon-location' && config.aws.maps.mapName
    ? 'amazon-location'
    : 'osm';
}

/**
 * Fetch a map tile from Amazon Location Service using backend IAM credentials.
 * This keeps API keys out of the frontend entirely — the browser requests
 * tiles from our own API, and the backend signs the GetMapTile call.
 */
export async function getMapTile(z, x, y) {
  if (mapsProvider() !== 'amazon-location') {
    const err = new Error('Amazon Location Service tiles are not enabled.');
    err.status = 404;
    throw err;
  }
  const { LocationClient, GetMapTileCommand } = await import('@aws-sdk/client-location');
  const client = new LocationClient({ region: config.aws.region });
  const response = await client.send(
    new GetMapTileCommand({
      MapName: config.aws.maps.mapName,
      Z: String(z),
      X: String(x),
      Y: String(y),
    }),
    { abortSignal: AbortSignal.timeout(12000) }
  );
  const bytes = await response.Blob.transformToByteArray();
  return {
    buffer: Buffer.from(bytes),
    contentType: response.ContentType || 'image/png',
  };
}
