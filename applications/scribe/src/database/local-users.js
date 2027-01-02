import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';

const accounts = [
  ['vincent@owner.com', 'Vincent', 'HOST'],
  ['admin@mail.com', 'Admin', 'ADMIN'],
  ['tests@mail.com', 'Tests', 'MEMBER'],
  ['dino@mail.com', 'Dino', 'MEMBER'],
  ['dina@mail.com', 'Dina', 'MEMBER'],
  ['alicia@mail.com', 'Alicia Rey', 'MEMBER'],
  ['darren@mail.com', 'Darren Cole', 'MEMBER'],
  ['elena@mail.com', 'Elena Marsh', 'MEMBER'],
  ['ronan@mail.com', 'Ronan Blake', 'MEMBER'],
  ['isabelle@mail.com', 'Isabelle Green', 'MEMBER'],
  ['host@mail.com', 'Lord Aethan', 'HOST', 'Ravenford Town'],
  ['cohost@mail.com', 'Mira Vale', 'CO_HOST', 'Silverlake Valley'],
  ['traveler@mail.com', 'Clara Meadow', 'MEMBER', 'Valdora'],
];

function localEmail(email) {
  const name = email.trim().split('@')[0];
  return name.toLowerCase() === 'vincent' ? 'vincent@owner.com' : name + '@mail.com';
}

export async function syncLocalUsers(queryInterface, password, rounds, resetExisting = false) {
  const { sequelize } = queryInterface;
  if (!['localhost', '127.0.0.1', '::1'].includes(sequelize.config.host) ||
      (process.env.NODE_ENV || 'development') !== 'development') {
    throw new Error('Local account synchronization is only available on a development database.');
  }

  return sequelize.transaction(async transaction => {
    const options = { transaction };
    await sequelize.query('LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE', options);
    const [users] = await sequelize.query('SELECT id, email, password_hash FROM users', options);
    const ids = new Map();
    for (const user of users) {
      const email = localEmail(user.email).toLowerCase();
      if (ids.has(email)) throw new Error('Two existing accounts would have the same email: ' + email);
      ids.set(email, user.id);
    }

    const now = new Date();
    for (const user of users) {
      const email = localEmail(user.email);
      const changes = {};
      if (email !== user.email) changes.email = email;
      if (resetExisting && !(await bcrypt.compare(password, user.password_hash))) {
        changes.password_hash = await bcrypt.hash(password, rounds);
      }
      if (Object.keys(changes).length) {
        await queryInterface.bulkUpdate('users', { ...changes, updated_at: now }, { id: user.id }, options);
      }
    }

    for (const [email, name, role, location] of accounts) {
      if (ids.has(email)) continue;
      const id = randomUUID();
      await queryInterface.bulkInsert('users', [{
        id, email, name, role, username: email.split('@')[0], location: location || null,
        password_hash: await bcrypt.hash(password, rounds), verified: true, suspended: false,
        created_at: now, updated_at: now,
      }], options);
      ids.set(email, id);
    }
    return ids;
  });
}
