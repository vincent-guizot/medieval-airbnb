import { execFileSync } from 'node:child_process';
import pg from 'pg';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from '../src/common/config/env.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = loadEnv();
const targetUrl = env.DIRECT_URL || env.DATABASE_URL;

if (env.SKIP_DB_CREATE || /\.neon\.tech\b/i.test(targetUrl)) {
  process.stdout.write('Skipping db:create (Neon cloud host or SKIP_DB_CREATE=true).\n');
  process.exit(0);
}

const target = new URL(targetUrl);
const database = decodeURIComponent(target.pathname.slice(1));
target.pathname = '/postgres';
const client = new pg.Client({ connectionString: target.href });
let exists;
try {
  await client.connect();
  const result = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
  exists = result.rowCount > 0;
} finally {
  await client.end();
}
if (exists) {
  process.stdout.write('Database already exists. Skipping db:create.\n');
  process.exit(0);
}

const cliBin = path.join(rootDir, 'node_modules', 'sequelize-cli', 'lib', 'sequelize');
execFileSync(process.execPath, [cliBin, 'db:create'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
});
