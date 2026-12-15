import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const useSsl = String(process.env.PGSSL || 'false').toLowerCase() === 'true';

export const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: useSsl ? { rejectUnauthorized: false } : false,
      }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || 'proenergy_proenergy',
        database: process.env.PGDATABASE || 'proenergy_africa',
        password: process.env.PGPASSWORD || '',
        ssl: useSsl ? { rejectUnauthorized: false } : false,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      }
);

pool.on('error', (err) => {
  console.error('[PostgreSQL] Pool error:', err.message);
});

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function checkDbHealth() {
  try {
    const res = await pool.query('SELECT NOW() AS now, current_database() AS db');
    return { ok: true, database: res.rows[0].db, timestamp: res.rows[0].now };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
