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

export function resolvePgSslConfig(connectionString, env = process.env) {
  const dbSsl = String(env.DB_SSL || '').trim().toLowerCase();
  if (dbSsl === 'false' || dbSsl === '0' || dbSsl === 'disable') {
    return false;
  }

  let hostname = '';
  try {
    hostname = new URL(String(connectionString || '')).hostname.toLowerCase();
  } catch {
    hostname = '';
  }

  const isLocalHost =
    hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  const urlRequiresSsl =
    /sslmode=(require|verify-ca|verify-full|prefer)/i.test(String(connectionString || '')) ||
    hostname.endsWith('.neon.tech') ||
    hostname.endsWith('.render.com');

  if (dbSsl === 'true' || dbSsl === '1' || urlRequiresSsl || (env.NODE_ENV === 'production' && !isLocalHost)) {
    return {
      rejectUnauthorized: String(env.DB_SSL_REJECT_UNAUTHORIZED || '').trim().toLowerCase() === 'true'
    };
  }

  return false;
}

function shouldUsePglite() {
  const isProd = String(process.env.NODE_ENV || '').trim().toLowerCase() === 'production';
  if (isProd) {
    if (String(process.env.DB_DRIVER || '').trim().toLowerCase() === 'pglite') {
      throw new Error('PGlite is forbidden in production. Configure DATABASE_URL for PostgreSQL.');
    }
    if (!String(process.env.DATABASE_URL || '').trim()) {
      throw new Error('DATABASE_URL is required in production. PGlite is disabled in production.');
    }
    return false;
  }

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
    const connectionString = String(process.env.DATABASE_URL || '').trim();
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set.');
    }
    pool = new pg.Pool({
      connectionString,
      ssl: resolvePgSslConfig(connectionString),
      max: Number(process.env.PG_POOL_MAX || 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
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
