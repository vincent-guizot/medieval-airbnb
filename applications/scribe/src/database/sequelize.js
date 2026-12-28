import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createModels } = require('../../models/index.cjs');

let cachedDb = null;

export function getDatabase(databaseUrl = null) {
  if (!cachedDb) {
    cachedDb = createModels(databaseUrl);
  }
  return cachedDb;
}

export async function probeDatabase(db = getDatabase()) {
  await db.sequelize.authenticate();
}
