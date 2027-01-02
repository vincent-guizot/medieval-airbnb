import crypto from 'node:crypto';
import { BOOKING_STATUS, ERROR_CODES, INVITATION_STATUS, PROPERTY_STATUS } from '../constants/index.js';
import { AppError } from '../common/contract/response.js';
import { toIsoUtc } from '../helpers/index.js';
import { DEFAULT_APP_SETTINGS, INITIAL_PROPERTIES } from './seed-data.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function plain(row) {
  if (!row) return null;
  const obj = typeof row.get === 'function' ? row.get({ plain: true }) : { ...row };
  if (obj.createdAt) obj.createdAt = toIsoUtc(obj.createdAt);
  if (obj.updatedAt) obj.updatedAt = toIsoUtc(obj.updatedAt);
  if (obj.expiresAt) obj.expiresAt = toIsoUtc(obj.expiresAt);
  if (obj.revokedAt) obj.revokedAt = toIsoUtc(obj.revokedAt);
  return obj;
}

function hasOverlap(existingList, { propertyId, roomIndex, checkIn, checkOut, ignoreBookingId = null }) {
  return existingList.some(
    (b) =>
      b.propertyId === propertyId &&
      b.id !== ignoreBookingId &&
      b.status !== BOOKING_STATUS.CANCELLED &&
      Number(b.roomIndex) === Number(roomIndex) &&
      b.checkIn < checkOut &&
      b.checkOut > checkIn,
  );
}

function hasBlockedDate(blockedDates, checkIn, checkOut) {
  if (!Array.isArray(blockedDates)) return false;
  return blockedDates.some((date) => date >= checkIn && date < checkOut);
}

export function createSequelizeRepository(db) {
  const { User, RefreshToken, Property, Booking, Invitation, Favorite, AppSetting, sequelize } = db;

  return {
    async checkDatabase() {
      await sequelize.authenticate();
    },

    async findUserById(id) {
      if (!UUID_RE.test(String(id || ''))) return null;
      return plain(await User.findByPk(id));
    },

    async findUserByEmail(email) {
      const normalized = String(email || '').trim().toLowerCase();
      return plain(await User.findOne({ where: { email: normalized } }));
    },

    async createUser(data) {
      const created = await User.create({
        ...data,
        email: data.email.trim().toLowerCase(),
        username: data.username || data.email.trim().toLowerCase().split('@')[0],
      });
      return plain(created);
    },

    async updateUser(id, patch) {
      const row = await User.findByPk(id);
      if (!row) return null;
      await row.update(patch);
      return plain(row);
    },

    async listUsers() {
      const rows = await User.findAll({ order: [['createdAt', 'DESC']] });
      return rows.map(plain);
    },

    async saveRefreshToken({ userId, tokenHash, expiresAt }) {
      const row = await RefreshToken.create({ userId, tokenHash, expiresAt });
      return plain(row);
    },

    async findRefreshToken(tokenHash) {
      return plain(await RefreshToken.findOne({ where: { tokenHash } }));
    },

    async revokeRefreshToken(tokenHash) {
      const row = await RefreshToken.findOne({ where: { tokenHash } });
      if (!row) return false;
      await row.update({ revokedAt: new Date() });
      return true;
    },

    async revokeAllUserRefreshTokens(userId) {
      await RefreshToken.update(
        { revokedAt: new Date() },
        { where: { userId, revokedAt: null } },
      );
    },

    async listProperties() {
      const rows = await Property.findAll({
        include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
        order: [['createdAt', 'ASC']],
      });
      return rows.map((r) => {
        const obj = plain(r);
        obj.hostName = obj.owner?.name || 'Royal Host';
        return obj;
      });
    },

    async findPropertyByIdOrSlug(idOrSlug) {
      const key = String(idOrSlug || '').trim();
      const where = UUID_RE.test(key) ? { id: key } : { slug: key };
      const row = await Property.findOne({
        where,
        include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
      });
      if (!row) return null;
      const obj = plain(row);
      obj.hostName = obj.owner?.name || 'Royal Host';
      return obj;
    },

    async updateProperty(id, patch) {
      const row = await Property.findByPk(id);
      if (!row) return null;
      await row.update(patch);
      return this.findPropertyByIdOrSlug(id);
    },

    async listBookings() {
      const rows = await Booking.findAll({ order: [['createdAt', 'DESC']] });
      return rows.map(plain);
    },

    async findBookingByIdOrRef(idOrRef) {
      const key = String(idOrRef || '').trim();
      const where = UUID_RE.test(key) ? { id: key } : { referenceCode: key };
      return plain(await Booking.findOne({ where }));
    },

    async createBookingAtomic(payload) {
      return sequelize.transaction(async (transaction) => {
        const property = await Property.findByPk(payload.propertyId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });
        if (!property) {
          throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Property not found');
        }
        const propPlain = plain(property);
        if (hasBlockedDate(propPlain.blockedDates, payload.checkIn, payload.checkOut)) {
          throw new AppError(
            409,
            ERROR_CODES.ROOM_UNAVAILABLE,
            'Selected dates are blocked on the availability calendar',
          );
        }
        const existing = (
          await Booking.findAll({
            where: { propertyId: payload.propertyId },
            transaction,
            lock: transaction.LOCK.UPDATE,
          })
        ).map(plain);

        if (hasOverlap(existing, payload)) {
          throw new AppError(
            409,
            ERROR_CODES.ROOM_UNAVAILABLE,
            'Selected room is unavailable for those dates',
          );
        }

        const created = await Booking.create(payload, { transaction });
        return plain(created);
      });
    },

    async updateBooking(id, patch, checkOverlap = false) {
      return sequelize.transaction(async (transaction) => {
        const row = await Booking.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!row) return null;
        if (checkOverlap) {
          const property = await Property.findByPk(row.propertyId, { transaction });
          const propPlain = plain(property);
          const nextIn = patch.checkIn ?? row.checkIn;
          const nextOut = patch.checkOut ?? row.checkOut;
          if (hasBlockedDate(propPlain?.blockedDates, nextIn, nextOut)) {
            throw new AppError(
              409,
              ERROR_CODES.ROOM_UNAVAILABLE,
              'Selected dates are blocked on the availability calendar',
            );
          }
          const existing = (
            await Booking.findAll({
              where: { propertyId: row.propertyId },
              transaction,
            })
          ).map(plain);
          if (
            hasOverlap(existing, {
              propertyId: row.propertyId,
              roomIndex: row.roomIndex,
              checkIn: nextIn,
              checkOut: nextOut,
              ignoreBookingId: row.id,
            })
          ) {
            throw new AppError(
              409,
              ERROR_CODES.ROOM_UNAVAILABLE,
              'Selected room is unavailable for those dates',
            );
          }
        }
        await row.update(patch, { transaction });
        return plain(row);
      });
    },

    async listInvitations() {
      const rows = await Invitation.findAll({ order: [['createdAt', 'DESC']] });
      return rows.map(plain);
    },

    async findInvitationById(id) {
      if (!UUID_RE.test(String(id || ''))) return null;
      return plain(await Invitation.findByPk(id));
    },

    async createInvitation(data) {
      const created = await Invitation.create(data);
      return plain(created);
    },

    async updateInvitation(id, patch) {
      const row = await Invitation.findByPk(id);
      if (!row) return null;
      await row.update(patch);
      return plain(row);
    },

    async listFavorites() {
      const rows = await Favorite.findAll({ order: [['createdAt', 'DESC']] });
      return rows.map(plain);
    },

    async findFavoriteById(id) {
      if (!UUID_RE.test(String(id || ''))) return null;
      return plain(await Favorite.findByPk(id));
    },

    async listFavoritesByUser(userId) {
      const rows = await Favorite.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
      });
      return rows.map(plain);
    },

    async addFavorite(userId, propertyId) {
      const [row] = await Favorite.findOrCreate({
        where: { userId, propertyId },
        defaults: { userId, propertyId },
      });
      return plain(row);
    },

    async removeFavorite(userId, propertyId) {
      const deleted = await Favorite.destroy({ where: { userId, propertyId } });
      return deleted > 0;
    },

    async getAppSettings() {
      const row = await AppSetting.findOne({ where: { key: 'platform' } });
      if (!row) return { ...DEFAULT_APP_SETTINGS };
      const obj = plain(row);
      return { ...DEFAULT_APP_SETTINGS, ...(obj.value || {}) };
    },

    async saveAppSettings(patch) {
      const current = await this.getAppSettings();
      const next = { ...current, ...patch };
      const existing = await AppSetting.findOne({ where: { key: 'platform' } });
      if (existing) {
        await existing.update({ value: next });
      } else {
        await AppSetting.create({ key: 'platform', value: next });
      }
      return next;
    },

    async getStats() {
      const isoOrNull = (v) => (v ? toIsoUtc(v) : null);
      const [
        propertiesTotal,
        propertiesActive,
        propertiesInactive,
        propertiesDraft,
        bookingsTotal,
        bookingsUpcoming,
        bookingsStayingNow,
        bookingsCompleted,
        bookingsCancelled,
        usersTotal,
        invitationsTotal,
        invitationsPending,
        invitationsAccepted,
        invitationsDeclined,
        invitationsRevoked,
        latestProperty,
        latestBooking,
        latestUser,
      ] = await Promise.all([
        Property.count(),
        Property.count({ where: { status: PROPERTY_STATUS.ACTIVE } }),
        Property.count({ where: { status: PROPERTY_STATUS.INACTIVE } }),
        Property.count({ where: { status: PROPERTY_STATUS.DRAFT } }),
        Booking.count(),
        Booking.count({ where: { status: BOOKING_STATUS.UPCOMING } }),
        Booking.count({ where: { status: BOOKING_STATUS.STAYING_NOW } }),
        Booking.count({ where: { status: BOOKING_STATUS.COMPLETED } }),
        Booking.count({ where: { status: BOOKING_STATUS.CANCELLED } }),
        User.count(),
        Invitation.count(),
        Invitation.count({ where: { status: INVITATION_STATUS.PENDING } }),
        Invitation.count({ where: { status: INVITATION_STATUS.ACCEPTED } }),
        Invitation.count({ where: { status: INVITATION_STATUS.DECLINED } }),
        Invitation.count({ where: { status: INVITATION_STATUS.REVOKED } }),
        Property.max('createdAt'),
        Booking.max('createdAt'),
        User.max('createdAt'),
      ]);

      return {
        properties: {
          total: propertiesTotal,
          active: propertiesActive,
          inactive: propertiesInactive,
          draft: propertiesDraft,
        },
        bookings: {
          total: bookingsTotal,
          upcoming: bookingsUpcoming,
          stayingNow: bookingsStayingNow,
          completed: bookingsCompleted,
          cancelled: bookingsCancelled,
        },
        users: { total: usersTotal },
        invitations: {
          total: invitationsTotal,
          pending: invitationsPending,
          accepted: invitationsAccepted,
          declined: invitationsDeclined,
          revoked: invitationsRevoked,
        },
        latest: {
          property: isoOrNull(latestProperty),
          booking: isoOrNull(latestBooking),
          user: isoOrNull(latestUser),
        },
      };
    },
  };
}

export function createMemoryRepository({ healthy = true, seedCatalog = true } = {}) {
  let isHealthy = healthy;
  const users = new Map();
  const refreshTokens = new Map();
  const properties = new Map();
  const bookings = new Map();
  const invitations = new Map();
  const favorites = new Map();
  let appSettings = { ...DEFAULT_APP_SETTINGS };

  const defaultHostId = crypto.randomUUID();
  if (seedCatalog) {
    const now = toIsoUtc();
    users.set(defaultHostId, {
      id: defaultHostId,
      email: 'host@mail.com',
      name: 'Lord Aethan',
      username: 'lord.aethan',
      role: 'HOST',
      passwordHash: '$2b$10$invalidplaceholderhashforseededhostaccount00000000000',
      verified: true,
      suspended: false,
      location: 'Ravenford Town',
      bio: 'Keeper of historic riverfront inns.',
      preference: 'Castles and timber inns',
      createdAt: now,
      updatedAt: now,
    });

    INITIAL_PROPERTIES.forEach((item, idx) => {
      const id = crypto.randomUUID();
      const ts = toIsoUtc(new Date(Date.now() - (INITIAL_PROPERTIES.length - idx) * 60_000));
      properties.set(id, {
        id,
        ...structuredClone(item),
        ownerId: defaultHostId,
        createdAt: ts,
        updatedAt: ts,
      });
    });
  }

  function enrichProperty(prop) {
    if (!prop) return null;
    const owner = users.get(prop.ownerId);
    return {
      ...structuredClone(prop),
      hostName: owner?.name || 'Lord Aethan',
    };
  }

  return {
    setHealthy(next) {
      isHealthy = Boolean(next);
    },

    async checkDatabase() {
      if (!isHealthy) {
        throw new Error('Database connection unavailable');
      }
    },

    async findUserById(id) {
      const user = users.get(id);
      return user ? structuredClone(user) : null;
    },

    async findUserByEmail(email) {
      const normalized = String(email || '').trim().toLowerCase();
      for (const user of users.values()) {
        if (user.email === normalized) return structuredClone(user);
      }
      return null;
    },

    async createUser(data) {
      const normalized = data.email.trim().toLowerCase();
      for (const u of users.values()) {
        if (u.email === normalized) {
          const err = new Error('Email must be unique');
          err.name = 'SequelizeUniqueConstraintError';
          err.errors = [{ path: 'email', message: 'Email already registered' }];
          throw err;
        }
      }
      const now = toIsoUtc();
      const row = {
        id: data.id || crypto.randomUUID(),
        email: normalized,
        name: data.name,
        username: data.username || normalized.split('@')[0],
        role: data.role || 'MEMBER',
        passwordHash: data.passwordHash,
        verified: Boolean(data.verified),
        suspended: Boolean(data.suspended),
        location: data.location ?? null,
        bio: data.bio ?? null,
        preference: data.preference ?? null,
        createdAt: now,
        updatedAt: now,
      };
      users.set(row.id, row);
      return structuredClone(row);
    },

    async updateUser(id, patch) {
      const current = users.get(id);
      if (!current) return null;
      const updated = {
        ...current,
        ...patch,
        updatedAt: toIsoUtc(),
      };
      users.set(id, updated);
      return structuredClone(updated);
    },

    async listUsers() {
      return [...users.values()]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map((u) => structuredClone(u));
    },

    async saveRefreshToken({ userId, tokenHash, expiresAt }) {
      const now = toIsoUtc();
      const row = {
        id: crypto.randomUUID(),
        userId,
        tokenHash,
        expiresAt: toIsoUtc(expiresAt),
        revokedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      refreshTokens.set(tokenHash, row);
      return structuredClone(row);
    },

    async findRefreshToken(tokenHash) {
      const row = refreshTokens.get(tokenHash);
      return row ? structuredClone(row) : null;
    },

    async revokeRefreshToken(tokenHash) {
      const row = refreshTokens.get(tokenHash);
      if (!row) return false;
      row.revokedAt = toIsoUtc();
      row.updatedAt = row.revokedAt;
      return true;
    },

    async revokeAllUserRefreshTokens(userId) {
      const now = toIsoUtc();
      for (const row of refreshTokens.values()) {
        if (row.userId === userId && !row.revokedAt) {
          row.revokedAt = now;
          row.updatedAt = now;
        }
      }
    },

    async listProperties() {
      return [...properties.values()]
        .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
        .map(enrichProperty);
    },

    async findPropertyByIdOrSlug(idOrSlug) {
      const key = String(idOrSlug || '').trim();
      if (properties.has(key)) return enrichProperty(properties.get(key));
      for (const prop of properties.values()) {
        if (prop.slug === key) return enrichProperty(prop);
      }
      return null;
    },

    async updateProperty(id, patch) {
      const current = properties.get(id);
      if (!current) return null;
      const updated = {
        ...current,
        ...structuredClone(patch),
        updatedAt: toIsoUtc(),
      };
      properties.set(id, updated);
      return enrichProperty(updated);
    },

    async listBookings() {
      return [...bookings.values()]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map((b) => structuredClone(b));
    },

    async findBookingByIdOrRef(idOrRef) {
      const key = String(idOrRef || '').trim();
      if (bookings.has(key)) return structuredClone(bookings.get(key));
      for (const booking of bookings.values()) {
        if (booking.referenceCode === key) return structuredClone(booking);
      }
      return null;
    },

    async createBookingAtomic(payload) {
      const property = properties.get(payload.propertyId);
      if (!property) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Property not found');
      }
      if (hasBlockedDate(property.blockedDates, payload.checkIn, payload.checkOut)) {
        throw new AppError(
          409,
          ERROR_CODES.ROOM_UNAVAILABLE,
          'Selected dates are blocked on the availability calendar',
        );
      }
      const existing = [...bookings.values()];
      if (hasOverlap(existing, payload)) {
        throw new AppError(
          409,
          ERROR_CODES.ROOM_UNAVAILABLE,
          'Selected room is unavailable for those dates',
        );
      }
      const now = toIsoUtc();
      const created = {
        id: crypto.randomUUID(),
        ...structuredClone(payload),
        createdAt: now,
        updatedAt: now,
      };
      bookings.set(created.id, created);
      return structuredClone(created);
    },

    async updateBooking(id, patch, checkOverlap = false) {
      const current = bookings.get(id);
      if (!current) return null;
      if (checkOverlap) {
        const property = properties.get(current.propertyId);
        const nextIn = patch.checkIn ?? current.checkIn;
        const nextOut = patch.checkOut ?? current.checkOut;
        if (hasBlockedDate(property?.blockedDates, nextIn, nextOut)) {
          throw new AppError(
            409,
            ERROR_CODES.ROOM_UNAVAILABLE,
            'Selected dates are blocked on the availability calendar',
          );
        }
        if (
          hasOverlap([...bookings.values()], {
            propertyId: current.propertyId,
            roomIndex: current.roomIndex,
            checkIn: nextIn,
            checkOut: nextOut,
            ignoreBookingId: current.id,
          })
        ) {
          throw new AppError(
            409,
            ERROR_CODES.ROOM_UNAVAILABLE,
            'Selected room is unavailable for those dates',
          );
        }
      }
      const updated = {
        ...current,
        ...structuredClone(patch),
        updatedAt: toIsoUtc(),
      };
      bookings.set(id, updated);
      return structuredClone(updated);
    },

    async listInvitations() {
      return [...invitations.values()]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map((i) => structuredClone(i));
    },

    async findInvitationById(id) {
      const row = invitations.get(id);
      return row ? structuredClone(row) : null;
    },

    async createInvitation(data) {
      const now = toIsoUtc();
      const row = {
        id: crypto.randomUUID(),
        ...structuredClone(data),
        createdAt: now,
        updatedAt: now,
      };
      invitations.set(row.id, row);
      return structuredClone(row);
    },

    async updateInvitation(id, patch) {
      const current = invitations.get(id);
      if (!current) return null;
      const updated = {
        ...current,
        ...structuredClone(patch),
        updatedAt: toIsoUtc(),
      };
      invitations.set(id, updated);
      return structuredClone(updated);
    },

    async listFavorites() {
      return [...favorites.values()]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map((f) => structuredClone(f));
    },

    async findFavoriteById(id) {
      const row = favorites.get(id);
      return row ? structuredClone(row) : null;
    },

    async listFavoritesByUser(userId) {
      return [...favorites.values()]
        .filter((f) => f.userId === userId)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map((f) => structuredClone(f));
    },

    async addFavorite(userId, propertyId) {
      const key = `${userId}:${propertyId}`;
      if (favorites.has(key)) return structuredClone(favorites.get(key));
      const now = toIsoUtc();
      const row = {
        id: crypto.randomUUID(),
        userId,
        propertyId,
        createdAt: now,
        updatedAt: now,
      };
      favorites.set(key, row);
      return structuredClone(row);
    },

    async removeFavorite(userId, propertyId) {
      return favorites.delete(`${userId}:${propertyId}`);
    },

    async getAppSettings() {
      return structuredClone(appSettings);
    },

    async saveAppSettings(patch) {
      appSettings = { ...appSettings, ...structuredClone(patch) };
      return structuredClone(appSettings);
    },

    async getStats() {
      const allProps = [...properties.values()];
      const allBookings = [...bookings.values()];
      const allUsers = [...users.values()];
      const allInvitations = [...invitations.values()];
      const latestOf = (rows) => {
        if (rows.length === 0) return null;
        return rows.reduce(
          (max, row) => (Date.parse(row.createdAt) > Date.parse(max) ? row.createdAt : max),
          rows[0].createdAt,
        );
      };

      return {
        properties: {
          total: allProps.length,
          active: allProps.filter((p) => p.status === PROPERTY_STATUS.ACTIVE).length,
          inactive: allProps.filter((p) => p.status === PROPERTY_STATUS.INACTIVE).length,
          draft: allProps.filter((p) => p.status === PROPERTY_STATUS.DRAFT).length,
        },
        bookings: {
          total: allBookings.length,
          upcoming: allBookings.filter((b) => b.status === BOOKING_STATUS.UPCOMING).length,
          stayingNow: allBookings.filter((b) => b.status === BOOKING_STATUS.STAYING_NOW).length,
          completed: allBookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED).length,
          cancelled: allBookings.filter((b) => b.status === BOOKING_STATUS.CANCELLED).length,
        },
        users: { total: allUsers.length },
        invitations: {
          total: allInvitations.length,
          pending: allInvitations.filter((i) => i.status === INVITATION_STATUS.PENDING).length,
          accepted: allInvitations.filter((i) => i.status === INVITATION_STATUS.ACCEPTED).length,
          declined: allInvitations.filter((i) => i.status === INVITATION_STATUS.DECLINED).length,
          revoked: allInvitations.filter((i) => i.status === INVITATION_STATUS.REVOKED).length,
        },
        latest: {
          property: latestOf(allProps),
          booking: latestOf(allBookings),
          user: latestOf(allUsers),
        },
      };
    },
  };
}
