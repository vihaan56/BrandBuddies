import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { SCHEMA_STATEMENTS } from './schema.js';
import { seedInitialData } from './seed.js';

const { Pool } = pg;

export class DatabaseConfigError extends Error {
  constructor(message) {
    super(message);
    this.code = 'DATABASE_NOT_CONFIGURED';
  }
}

function translateSqlForSqlite(sql, params = []) {
  const orderedParams = [];
  const translatedSql = sql.replace(/\$(\d+)/g, (_, numStr) => {
    const idx = Number(numStr) - 1;
    orderedParams.push(params[idx]);
    return '?';
  });
  return { sql: translatedSql, params: orderedParams };
}

async function createSqliteAdapter(sqlitePath) {
  const { DatabaseSync } = await import('node:sqlite');
  if (sqlitePath !== ':memory:') {
    fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  }
  const raw = new DatabaseSync(sqlitePath);
  raw.exec('PRAGMA journal_mode = WAL;');
  raw.exec('PRAGMA foreign_keys = ON;');

  const adapter = {
    dialect: 'sqlite',
    persistent: sqlitePath !== ':memory:',
    async exec(sql) {
      raw.exec(sql);
    },
    async all(sql, params = []) {
      const t = translateSqlForSqlite(sql, params);
      const stmt = raw.prepare(t.sql);
      return stmt.all(...t.params);
    },
    async get(sql, params = []) {
      const t = translateSqlForSqlite(sql, params);
      const stmt = raw.prepare(t.sql);
      return stmt.get(...t.params) ?? null;
    },
    async run(sql, params = []) {
      const t = translateSqlForSqlite(sql, params);
      const stmt = raw.prepare(t.sql);
      return stmt.run(...t.params);
    },
    async transaction(fn) {
      raw.exec('BEGIN');
      try {
        const result = await fn(adapter);
        raw.exec('COMMIT');
        return result;
      } catch (err) {
        raw.exec('ROLLBACK');
        throw err;
      }
    },
    async close() {
      raw.close();
    },
  };

  for (const stmt of SCHEMA_STATEMENTS) {
    raw.exec(stmt);
  }
  await seedInitialData(adapter);
  return adapter;
}

async function createPostgresAdapter(connectionString) {
  const pool = new Pool({
    connectionString,
    ssl:
      process.env.PGSSLMODE === 'disable' || connectionString.includes('localhost')
        ? false
        : { rejectUnauthorized: false },
  });

  const makeRunner = (client) => ({
    dialect: 'postgres',
    persistent: true,
    async exec(sql) {
      await client.query(sql);
    },
    async all(sql, params = []) {
      const res = await client.query(sql, params);
      return res.rows;
    },
    async get(sql, params = []) {
      const res = await client.query(sql, params);
      return res.rows[0] ?? null;
    },
    async run(sql, params = []) {
      const res = await client.query(sql, params);
      return { changes: res.rowCount };
    },
  });

  const adapter = {
    ...makeRunner(pool),
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const txRunner = makeRunner(client);
        const result = await fn(txRunner);
        await client.query('COMMIT');
        return result;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
    async close() {
      await pool.end();
    },
  };

  for (const stmt of SCHEMA_STATEMENTS) {
    await pool.query(stmt);
  }
  await seedInitialData(adapter);
  return adapter;
}

let cachedDbPromise = null;

export async function createDatabase(options = {}) {
  const databaseUrl =
    options.databaseUrl ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.POSTGRES_PRISMA_URL;

  if (databaseUrl && databaseUrl.trim() !== '') {
    return createPostgresAdapter(databaseUrl.trim());
  }

  const isVercelServerless =
    Boolean(process.env.VERCEL || process.env.VERCEL_ENV) && !options.sqlitePath;
  if (isVercelServerless) {
    throw new DatabaseConfigError(
      'DATABASE_URL (or POSTGRES_URL) is not configured in Vercel Environment Variables. Serverless local disk is ephemeral; configure a PostgreSQL database (Neon, Supabase, or Vercel Postgres) so Admin changes persist and sync to the public website.',
    );
  }

  const sqlitePath =
    options.sqlitePath ??
    process.env.SQLITE_PATH ??
    path.resolve(process.cwd(), '.data', 'brandbuddies.db');
  return createSqliteAdapter(sqlitePath);
}

export function getDatabase() {
  if (!cachedDbPromise) {
    cachedDbPromise = createDatabase().catch((err) => {
      cachedDbPromise = null;
      throw err;
    });
  }
  return cachedDbPromise;
}

export function resetCachedDatabase() {
  cachedDbPromise = null;
}
