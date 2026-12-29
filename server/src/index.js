import { config, validateProductionConfig } from './config.js';
import { getDriverName, initSchema } from './db/index.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { startInactivityScheduler } from './services/inactivityJob.js';
import { startJobSyncScheduler } from './services/jobService.js';

async function start() {
  validateProductionConfig();
  await initSchema();
  await seedDatabase({ reset: false });
  startInactivityScheduler();
  startJobSyncScheduler();

  const app = createApp();
  app.listen(config.port, '0.0.0.0', () => {
    console.log(
      `SkillnaviX API listening on http://0.0.0.0:${config.port} (env: ${config.nodeEnv}, db driver: ${getDriverName()}, serveClient: ${config.serveClient})`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start SkillnaviX server:', err?.message || err);
  process.exit(1);
});
