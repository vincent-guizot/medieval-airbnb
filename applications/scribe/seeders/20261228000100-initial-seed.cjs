'use strict';

const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const { INITIAL_PROPERTIES, DEFAULT_APP_SETTINGS } = await import('../src/database/seed-data.js');

    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    const adminName = (process.env.ADMIN_NAME || 'Admin').trim();
    const rounds = Math.max(4, Number(process.env.BCRYPT_ROUNDS) || 10);
    const now = new Date();

    async function ensureUser({ email, name, role, plainPassword, verified = true, location = null }) {
      const normalized = email.trim().toLowerCase();
      const [existing] = await queryInterface.sequelize.query(
        'SELECT id FROM users WHERE email = :email LIMIT 1',
        { replacements: { email: normalized } },
      );
      if (existing.length > 0) {
        return existing[0].id;
      }
      const id = crypto.randomUUID();
      const hash = await bcrypt.hash(plainPassword, rounds);
      await queryInterface.bulkInsert('users', [
        {
          id,
          email: normalized,
          name,
          username: normalized.split('@')[0],
          role,
          password_hash: hash,
          verified,
          suspended: false,
          location,
          created_at: now,
          updated_at: now,
        },
      ]);
      return id;
    }

    const local = ['localhost', '127.0.0.1', '::1'].includes(queryInterface.sequelize.config.host)
      && (process.env.NODE_ENV || 'development') === 'development';
    let hostId;
    let coHostId;
    if (local) {
      const { syncLocalUsers } = await import('../src/database/local-users.js');
      const ids = await syncLocalUsers(queryInterface, process.env.SEED_SAMPLE_PASSWORD || '123', rounds);
      hostId = ids.get('host@mail.com');
      coHostId = ids.get('cohost@mail.com');
    } else {
      if (adminPassword === '123' || process.env.SEED_SAMPLE_PASSWORD === '123') {
        throw new Error('Use separate seed credentials for non-local databases.');
      }
      if (adminEmail && adminPassword) {
        await ensureUser({
          email: adminEmail,
          name: adminName,
          role: 'ADMIN',
          plainPassword: adminPassword,
          verified: true,
          location: 'Royal Citadel',
        });
      }

      const seedPass = process.env.SEED_SAMPLE_PASSWORD || crypto.randomBytes(18).toString('hex');
      hostId = await ensureUser({
        email: 'host@mail.com',
        name: 'Lord Aethan',
        role: 'HOST',
        plainPassword: seedPass,
        verified: true,
        location: 'Ravenford Town',
      });

      coHostId = await ensureUser({
        email: 'cohost@mail.com',
        name: 'Mira Vale',
        role: 'CO_HOST',
        plainPassword: seedPass,
        verified: true,
        location: 'Silverlake Valley',
      });

      await ensureUser({
        email: 'traveler@mail.com',
        name: 'Clara Meadow',
        role: 'MEMBER',
        plainPassword: seedPass,
        verified: true,
        location: 'Valdora',
      });
    }

    let firstPropertyId = null;
    for (const item of INITIAL_PROPERTIES) {
      const [existing] = await queryInterface.sequelize.query(
        'SELECT id, owner_id FROM properties WHERE slug = :slug LIMIT 1',
        { replacements: { slug: item.slug } },
      );
      if (existing.length > 0) {
        if (!firstPropertyId && existing[0].owner_id === hostId) firstPropertyId = existing[0].id;
        continue;
      }
      const id = crypto.randomUUID();
      if (!firstPropertyId) firstPropertyId = id;
      await queryInterface.bulkInsert('properties', [
        {
          id,
          slug: item.slug,
          owner_id: hostId,
          name: item.name,
          place: item.place,
          type: item.type,
          description: item.description,
          price: item.price,
          currency: item.currency,
          capacity: item.capacity,
          rating: item.rating,
          image: item.image,
          room_name: item.roomName,
          bed: item.bed,
          amenities: JSON.stringify(item.amenities),
          rooms: JSON.stringify(item.rooms),
          blocked_dates: JSON.stringify(item.blockedDates),
          status: item.status,
          created_at: now,
          updated_at: now,
        },
      ]);
    }

    if (firstPropertyId) {
      const [existingInv] = await queryInterface.sequelize.query(
        'SELECT id FROM invitations WHERE property_id = :propertyId AND member_id = :memberId LIMIT 1',
        { replacements: { propertyId: firstPropertyId, memberId: coHostId } },
      );
      if (existingInv.length === 0) {
        await queryInterface.bulkInsert('invitations', [
          {
            id: crypto.randomUUID(),
            property_id: firstPropertyId,
            host_id: hostId,
            member_id: coHostId,
            status: 'Accepted',
            created_at: now,
            updated_at: now,
          },
        ]);
      }
    }

    const [existingSettings] = await queryInterface.sequelize.query(
      "SELECT id FROM app_settings WHERE key = 'platform' LIMIT 1",
    );
    if (existingSettings.length === 0) {
      await queryInterface.bulkInsert('app_settings', [
        {
          id: crypto.randomUUID(),
          key: 'platform',
          value: JSON.stringify(DEFAULT_APP_SETTINGS),
          created_at: now,
          updated_at: now,
        },
      ]);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('app_settings', null, {});
    await queryInterface.bulkDelete('favorites', null, {});
    await queryInterface.bulkDelete('invitations', null, {});
    await queryInterface.bulkDelete('bookings', null, {});
    await queryInterface.bulkDelete('properties', null, {});
    await queryInterface.bulkDelete('refresh_tokens', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
