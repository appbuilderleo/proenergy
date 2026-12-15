import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

async function main() {
  const schema = fs.readFileSync(path.join(root, 'db', 'schema.sql'), 'utf8');
  const seed = fs.readFileSync(path.join(root, 'db', 'seed.sql'), 'utf8');

  console.log('Running PostgreSQL schema migration...');
  await pool.query(schema);
  console.log('Running seed data...');
  await pool.query(seed);
  console.log('PostgreSQL migration & seed completed successfully.');
  await pool.end();
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
