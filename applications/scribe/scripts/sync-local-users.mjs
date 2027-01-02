import { loadEnv } from '../src/common/config/env.js';
import { getDatabase } from '../src/database/sequelize.js';
import { syncLocalUsers } from '../src/database/local-users.js';

const env = loadEnv();
const { sequelize } = getDatabase(env.DATABASE_URL);
try {
  const ids = await syncLocalUsers(
    sequelize.getQueryInterface(), process.env.SEED_SAMPLE_PASSWORD || '123', env.BCRYPT_ROUNDS, true,
  );
  console.log('Local accounts synchronized:', ids.size);
} finally {
  await sequelize.close();
}
