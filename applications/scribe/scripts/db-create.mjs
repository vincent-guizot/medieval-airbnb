import { execFileSync } from 'node:child_process';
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

const cliBin = path.join(rootDir, 'node_modules', 'sequelize-cli', 'lib', 'sequelize');
execFileSync(process.execPath, [cliBin, 'db:create'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
});
