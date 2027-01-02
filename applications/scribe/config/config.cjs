const fs = require('node:fs');
const path = require('node:path');
const { fallbackUrl } = require('./database-url.cjs');

function loadDotenvFiles() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const files = ['.env', `.env.${nodeEnv}`, '.env.local'];
  const loaded = {};
  for (const name of files) {
    const filePath = path.resolve(__dirname, '..', name);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      loaded[key] = val;
    }
  }
  for (const [k, v] of Object.entries(loaded)) {
    if (process.env[k] === undefined) {
      process.env[k] = v;
    }
  }
}

loadDotenvFiles();

function makeConfig(defaultUrl) {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL || defaultUrl;
  const needsSsl = /\.neon\.tech\b/i.test(url) || /sslmode=require/i.test(url);
  return {
    url: url?.replace(/^postgresql:/i, 'postgres:'),
    dialect: 'postgres',
    logging: false,
    seederStorage: 'none',
    migrationStorageTableName: 'SequelizeMeta',
    dialectOptions: needsSsl
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
  };
}

module.exports = {
  development: makeConfig(fallbackUrl('development')),
  test: makeConfig(fallbackUrl('test')),
  production: makeConfig(undefined),
};
