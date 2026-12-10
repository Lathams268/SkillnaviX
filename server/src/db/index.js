import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { PGlite } from '@electric-sql/pglite';
import '../config.js';
import { runMigrations } from './migrate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let pool = null;
let pglite = null;
let driverName = null;

function shouldUsePglite() {
  if (process.env.DB_DRIVER === 'pglite') return true;
  if (process.env.DB_DRIVER === 'pg') return false;
  return !process.env.DATABASE_URL;
}

export async function getDb() {
  if (pool || pglite) {
    return { driver: driverName };
  }

  if (shouldUsePglite()) {
    const dataDir =
      process.env.NODE_ENV === 'test' || process.env.PGLITE_MEMORY === 'true'
        ? undefined
        : process.env.PGLITE_DIR || path.resolve(__dirname, '../../.pglite-data');
    pglite = dataDir ? new PGlite(dataDir) : new PGlite();
    await pglite.waitReady;
    driverName = 'pglite';
  } else {
    pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL
    });
    await pool.query('SELECT 1');
    driverName = 'pg';
  }

  return { driver: driverName };
}

export async function query(text, params = []) {
  await getDb();
  if (driverName === 'pglite') {
    return pglite.query(text, params);
  }
  return pool.query(text, params);
}

export async function execSql(sqlText) {
  await getDb();
  if (driverName === 'pglite') {
    return pglite.exec(sqlText);
  }
  return pool.query(sqlText);
}

export async function withTransaction(fn) {
  await getDb();
  if (driverName === 'pglite') {
    return pglite.transaction(async (tx) => {
      return fn({
        query: (text, params = []) => tx.query(text, params),
        exec: (sqlText) => tx.exec(sqlText)
      });
    });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn({
      query: (text, params = []) => client.query(text, params),
      exec: (sqlText) => client.query(sqlText)
    });
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function initSchema() {
  return runMigrations();
}

export async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
  if (pglite) {
    await pglite.close();
    pglite = null;
  }
  driverName = null;
}

export function getDriverName() {
  return driverName;
}
