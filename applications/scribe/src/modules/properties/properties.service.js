import { AppError } from '../../common/contract/response.js';
import { buildPagination, toOffsetLimit } from '../../common/pagination/pagination.js';
import {
  BOOKING_STATUS,
  ERROR_CODES,
  INVITATION_STATUS,
  ROLES,
} from '../../constants/index.js';

function todayDateOnly() {
  return new Date().toISOString().slice(0, 10);
}

export function createPropertiesService({ repo }) {
  async function getAccessiblePropertyIds(user) {
    const [allProperties, invitations] = await Promise.all([
      repo.listProperties(),
      repo.listInvitations(),
    ]);

    if (user.role === ROLES.ADMIN) {
      return new Set(allProperties.map((p) => p.id));
    }

    const ids = new Set();
    for (const p of allProperties) {
      if (user.role === ROLES.HOST && p.ownerId === user.id) {
        ids.add(p.id);
      } else if (
        invitations.some(
          (inv) =>
            inv.propertyId === p.id &&
            inv.memberId === user.id &&
            inv.hostId === p.ownerId &&
            inv.status === INVITATION_STATUS.ACCEPTED,
        )
      ) {
        ids.add(p.id);
      }
    }
    return ids;
  }

  async function assertPropertyAccess(user, idOrSlug, { hostOrAdminOnly = false } = {}) {
    const property = await repo.findPropertyByIdOrSlug(idOrSlug);
    if (!property) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Property not found');
    }

    if (user.role === ROLES.ADMIN) {
      return property;
    }

    if (user.role === ROLES.HOST && property.ownerId === user.id) {
      return property;
    }

    if (!hostOrAdminOnly) {
      const invitations = await repo.listInvitations();
      const assigned = invitations.some(
        (inv) =>
          inv.propertyId === property.id &&
          inv.memberId === user.id &&
          inv.hostId === property.ownerId &&
          inv.status === INVITATION_STATUS.ACCEPTED,
      );
      if (assigned) return property;
    }

    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Access to this property is denied');
  }

  async function listManagedProperties(user, query) {
    const [allProperties, allBookings, accessibleIds] = await Promise.all([
      repo.listProperties(),
      repo.listBookings(),
      getAccessiblePropertyIds(user),
    ]);

    const term = String(query.q || '').trim().toLowerCase();
    let list = allProperties
      .filter((p) => accessibleIds.has(p.id))
      .map((p) => {
        const propBookings = allBookings.filter((b) => b.propertyId === p.id);
        const revenue = propBookings.reduce(
          (sum, b) => sum + (b.status === BOOKING_STATUS.CANCELLED ? 0 : b.total),
          0,
        );
        return {
          ...p,
          bookingsCount: propBookings.length,
          revenue,
          isOwner: p.ownerId === user.id || user.role === ROLES.ADMIN,
        };
      })
      .filter((p) => {
        if (term && !`${p.name} ${p.place} ${p.hostName} ${p.slug}`.toLowerCase().includes(term)) {
          return false;
        }
        if (query.status && p.status !== query.status) return false;
        if (query.type && p.type !== query.type) return false;
        if (query.place && p.place !== query.place) return false;
        return true;
      });

    if (query.sort === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (query.sort === 'rating' || query.sort === '-rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    const { page, limit, offset } = toOffsetLimit(query);
    return {
      items: list.slice(offset, offset + limit),
      pagination: buildPagination({ page, limit, total: list.length }),
    };
  }

  async function getManagedProperty(user, idOrSlug) {
    const property = await assertPropertyAccess(user, idOrSlug, { hostOrAdminOnly: false });
    const bookings = (await repo.listBookings()).filter((b) => b.propertyId === property.id);
    const revenue = bookings.reduce(
      (sum, b) => sum + (b.status === BOOKING_STATUS.CANCELLED ? 0 : b.total),
      0,
    );
    return {
      ...property,
      bookingsCount: bookings.length,
      revenue,
      isOwner: property.ownerId === user.id || user.role === ROLES.ADMIN,
    };
  }

  async function updateManagedProperty(user, idOrSlug, body) {
    const property = await assertPropertyAccess(user, idOrSlug, { hostOrAdminOnly: true });

    if (body.capacity !== undefined) {
      const bookings = await repo.listBookings();
      const today = todayDateOnly();
      const violates = bookings.some(
        (b) =>
          b.propertyId === property.id &&
          b.status !== BOOKING_STATUS.CANCELLED &&
          b.checkOut > today &&
          b.guests > body.capacity,
      );
      if (violates) {
        throw new AppError(
          422,
          ERROR_CODES.UNPROCESSABLE,
          'Capacity is smaller than an existing upcoming reservation',
        );
      }
    }

    if (body.status && user.role !== ROLES.ADMIN && property.ownerId !== user.id) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Cannot modify listing status');
    }

    const patch = { ...body };
    if (body.roomName || body.bed || body.capacity) {
      const rooms = Array.isArray(property.rooms) ? structuredClone(property.rooms) : [];
      if (rooms.length > 0) {
        rooms[0] = {
          ...rooms[0],
          name: body.roomName ?? rooms[0].name,
          bed: body.bed ?? rooms[0].bed,
          maxGuests: body.capacity ?? rooms[0].maxGuests,
        };
        patch.rooms = rooms;
      }
    }

    return repo.updateProperty(property.id, patch);
  }

  async function updatePropertyAvailability(user, idOrSlug, { from, to, block }) {
    const property = await assertPropertyAccess(user, idOrSlug, { hostOrAdminOnly: false });
    const today = todayDateOnly();
    if (from < today || to < from) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        'Choose a valid date range starting today or later',
      );
    }

    if (block) {
      const bookings = await repo.listBookings();
      const conflict = bookings.some(
        (b) =>
          b.propertyId === property.id &&
          b.status !== BOOKING_STATUS.CANCELLED &&
          b.checkIn <= to &&
          b.checkOut > from,
      );
      if (conflict) {
        throw new AppError(
          409,
          ERROR_CODES.CONFLICT,
          'These dates overlap an existing reservation',
        );
      }
    }

    const days = new Set(Array.isArray(property.blockedDates) ? property.blockedDates : []);
    for (let ts = Date.parse(`${from}T00:00:00.000Z`); ts <= Date.parse(`${to}T00:00:00.000Z`); ts += 86_400_000) {
      const key = new Date(ts).toISOString().slice(0, 10);
      if (block) days.add(key);
      else days.delete(key);
    }

    return repo.updateProperty(property.id, { blockedDates: [...days].sort() });
  }

  return {
    getAccessiblePropertyIds,
    assertPropertyAccess,
    listManagedProperties,
    getManagedProperty,
    updateManagedProperty,
    updatePropertyAvailability,
  };
}
