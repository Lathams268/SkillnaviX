#!/usr/bin/env node
/**
 * Automated PostgreSQL backup script for SkillnaviX (Phase 6 Launch).
 * Reads DATABASE_URL from root .env, creates a timestamped pg_dump backup,
 * and prunes backups older than BACKUP_RETENTION_DAYS (default 14 days).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
dotenv.config({ path: path.join(rootDir, '.env') });
dotenv.config({ path: path.join(rootDir, 'server/.env') });

const databaseUrl = (process.env.DATABASE_URL || '').trim();
if (!databaseUrl) {
  console.error('ERROR: DATABASE_URL is not configured. Set it in .env before running backups.');
  process.exit(1);
}

const backupDir = path.resolve(process.env.BACKUP_DIR || path.join(rootDir, 'backups'));
const retentionDays = Number(process.env.BACKUP_RETENTION_DAYS || 14);
const pgDumpBin = process.env.PG_DUMP_BIN || 'pg_dump';

async function main() {
  await fs.mkdir(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outFile = path.join(backupDir, `skillnavix-${stamp}.sql`);

  execFileSync(pgDumpBin, [`--file=${outFile}`, '--no-owner', '--no-acl', databaseUrl], {
    stdio: 'inherit'
  });

  const stat = await fs.stat(outFile);
  console.log(`Backup succeeded: ${outFile} (${stat.size} bytes)`);

  // Retention cleanup
  const cutoffMs = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  const files = await fs.readdir(backupDir);
  let removed = 0;
  for (const name of files) {
    if (!name.startsWith('skillnavix-') || !name.endsWith('.sql')) continue;
    const full = path.join(backupDir, name);
    const info = await fs.stat(full);
    if (info.mtimeMs < cutoffMs) {
      await fs.unlink(full);
      removed += 1;
    }
  }
  if (removed > 0) {
    console.log(`Pruned ${removed} backup(s) older than ${retentionDays} days.`);
  }
}

main().catch((err) => {
  console.error('Backup failed:', err.message);
  process.exit(1);
});
