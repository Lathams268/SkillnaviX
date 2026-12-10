import { config } from './config.js';
import { getDriverName, initSchema } from './db/index.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';
import { startInactivityScheduler } from './services/inactivityJob.js';
import { startJobSyncScheduler } from './services/jobService.js';

async function start() {
  await initSchema();
  await seedDatabase({ reset: false });
  startInactivityScheduler();
  startJobSyncScheduler();

  const app = createApp();
  app.listen(config.port, () => {
    console.log(
      `SkillnaviX API listening on http://localhost:${config.port} (db driver: ${getDriverName()})`
    );
  });
}

start().catch((err) => {
  console.error('Failed to start SkillnaviX server:', err);
  process.exit(1);
});
