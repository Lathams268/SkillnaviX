import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeDb, query, withTransaction } from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

export async function runMigrations() {
  await query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const appliedRes = await query('SELECT filename FROM schema_migrations ORDER BY filename ASC');
  const applied = new Set(appliedRes.rows.map((r) => r.filename));

  const entries = await fs.readdir(MIGRATIONS_DIR, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
    .map((entry) => entry.name)
    .sort();

  const newlyApplied = [];
  for (const filename of files) {
    if (applied.has(filename)) continue;
    const sqlText = await fs.readFile(path.join(MIGRATIONS_DIR, filename), 'utf8');
    await withTransaction(async (tx) => {
      await tx.exec(sqlText);
      await tx.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename]);
    });
    newlyApplied.push(filename);
  }

  return newlyApplied;
}

if (process.argv[1] && process.argv[1].endsWith('migrate.js')) {
  runMigrations()
    .then(async (applied) => {
      console.log('Migrations up to date. Applied:', applied.length ? applied : 'none');
      await closeDb();
    })
    .catch(async (err) => {
      console.error('Migration failed:', err);
      await closeDb();
      process.exit(1);
    });
}
