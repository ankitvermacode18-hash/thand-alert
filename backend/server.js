import { createApp } from './app.js';
import { config } from './config/index.js';
import { store } from './services/store.js';

async function start() {
  await store.init();
  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log('');
    console.log(`  ThandAlert API running at http://localhost:${config.port}`);
    console.log(`  Storage     : ${store.mode === 'dynamodb' ? 'Amazon DynamoDB' : 'File-based demo store'}`);
    console.log(`  AWS mode    : ${config.aws.mode}`);
    console.log(`  Weather mode: ${config.weather.mode}`);
    console.log('');
  });

  const shutdown = (signal) => {
    console.log(`\n[${signal}] Shutting down ThandAlert API...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('Failed to start ThandAlert API:', err);
  process.exit(1);
});
