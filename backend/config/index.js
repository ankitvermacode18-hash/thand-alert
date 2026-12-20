import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const backendRoot = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(backendRoot, '.env') });

const normalizeMode = (value, fallback, allowed) => {
  const v = String(value || '').trim().toLowerCase();
  if (v === 'offline') return 'demo';
  return allowed.includes(v) ? v : fallback;
};

export const config = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGIN || '*')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  storage: {
    mode: String(process.env.DB_MODE || 'file').toLowerCase() === 'dynamodb' ? 'dynamodb' : 'file',
    filePath: process.env.DATA_FILE || path.join(backendRoot, 'data', 'store.json'),
    seedDemoData: String(process.env.SEED_DEMO_DATA || 'true').toLowerCase() !== 'false',
  },
  aws: {
    mode: normalizeMode(process.env.AWS_MODE, 'auto', ['auto', 'live', 'demo']),
    region: process.env.AWS_REGION || 'ap-south-1',
    tables: {
      requests: process.env.DYNAMODB_TABLE_REQUESTS || 'thandalert-requests',
      donations: process.env.DYNAMODB_TABLE_DONATIONS || 'thandalert-donations',
      subscriptions: process.env.DYNAMODB_TABLE_SUBSCRIPTIONS || 'thandalert-subscriptions',
      activities: process.env.DYNAMODB_TABLE_ACTIVITIES || 'thandalert-activities',
    },
    bedrockModelId: process.env.BEDROCK_MODEL_ID || 'amazon.nova-lite-v1:0',
    pollyHindiVoice: process.env.POLLY_HINDI_VOICE || 'Aditi',
    pollyEnglishVoice: process.env.POLLY_ENGLISH_VOICE || 'Raveena',
    snsTopicArn: process.env.SNS_TOPIC_ARN || '',
    snsSenderId: process.env.SNS_SENDER_ID || 'ThandAlert',
    maps: {
      provider: String(process.env.MAP_PROVIDER || 'osm').toLowerCase() === 'amazon-location' ? 'amazon-location' : 'osm',
      mapName: process.env.LOCATION_MAP_NAME || '',
    },
  },
  weather: {
    mode: normalizeMode(process.env.WEATHER_MODE, 'auto', ['auto', 'live', 'demo']),
    timeoutMs: Number(process.env.WEATHER_TIMEOUT_MS || 6000),
  },
};
