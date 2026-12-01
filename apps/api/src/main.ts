import { loadConfig } from './config.js';
import { db } from './db.js';
import { createApp } from './app.js';

const config = loadConfig();
const server = createApp(db, config).listen(config.port, config.host, () => {
  console.log(`API listening on ${config.host}:${config.port}`);
});
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => {
  server.close(() => db.$disconnect().finally(() => process.exit(0)));
});
