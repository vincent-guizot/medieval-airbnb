import crypto from 'node:crypto';
import { AppError } from '../../common/contract/response.js';
import { buildPagination, toOffsetLimit } from '../../common/pagination/pagination.js';
import {
  BOOKING_STATUS,
  CURRENCY,
  ERROR_CODES,
  PROPERTY_STATUS,
  ROLES,
} from '../../constants/index.js';
import { calculateNights } from '../../helpers/index.js';

function todayDateOnly() {
  return new Date().toISOString().slice(0, 10);
}

function deriveBookingStatus(booking) {
  if (booking.status === BOOKING_STATUS.CANCELLED) return BOOKING_STATUS.CANCELLED;
  if (booking.status === BOOKING_STATUS.STAYING_NOW) return BOOKING_STATUS.STAYING_NOW;
  if (booking.status === BOOKING_STATUS.COMPLETED) return BOOKING_STATUS.COMPLETED;
  return booking.checkOut <= todayDateOnly() ? BOOKING_STATUS.COMPLETED : BOOKING_STATUS.UPCOMING;
}

function enrichBooking(booking, propertiesMap) {
  const prop = propertiesMap.get(booking.propertyId);
  return {
    ...booking,
    status: deriveBookingStatus(booking),
    nights: calculateNights(booking.checkIn, booking.checkOut),
    property: prop
      ? {
          id: prop.id,
          slug: prop.slug,
          name: prop.name,
          place: prop.place,
          type: prop.type,
          image: prop.image,
          hostName: prop.hostName,
        }
      : null,
  };
}

export function createBookingsService({ repo, propertiesService }) {
  async function listBookings(user, query) {
    if (query.scope === 'admin' && user.role !== ROLES.ADMIN) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Administrator access is required');
    }

    const [allBookings, allProperties] = await Promise.all([
      repo.listBookings(),
      repo.listProperties(),
    ]);
    const propertiesMap = new Map(allProperties.map((p) => [p.id, p]));

    let scoped = allBookings;
    if (query.scope === 'personal') {
      scoped = allBookings.filter((b) => b.userId === user.id);
    } else if (query.scope === 'hosting') {
      const accessibleIds = await propertiesService.getAccessiblePropertyIds(user);
      scoped = allBookings.filter((b) => accessibleIds.has(b.propertyId));
    }

    let targetPropertyId = '';
    if (query.propertyId) {
      const foundProp = await repo.findPropertyByIdOrSlug(query.propertyId);
      targetPropertyId = foundProp ? foundProp.id : query.propertyId;
    }

    const term = String(query.q || '').trim().toLowerCase();
    const enriched = scoped
      .map((b) => enrichBooking(b, propertiesMap))
      .filter((b) => {
        if (query.status && query.status !== 'All' && b.status !== query.status) return false;
        if (targetPropertyId && b.propertyId !== targetPropertyId) return false;
        if (query.from && b.checkOut <= query.from) return false;
        if (query.to && b.checkIn > query.to) return false;
        if (term) {
          const hay = `${b.referenceCode} ${b.guestName} ${b.guestEmail} ${b.property?.name || ''}`.toLowerCase();
          if (!hay.includes(term)) return false;
        }
        return true;
      });

    const { page, limit, offset } = toOffsetLimit(query);
    return {
      items: enriched.slice(offset, offset + limit),
      pagination: buildPagination({ page, limit, total: enriched.length }),
    };
  }

  async function getBooking(user, idOrRef) {
    const booking = await repo.findBookingByIdOrRef(idOrRef);
    if (!booking) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Booking not found');
    }

    const isOwner = booking.userId === user.id;
    const isAdmin = user.role === ROLES.ADMIN;
    let isHostOrStaff = false;
    if (!isOwner && !isAdmin) {
      const accessible = await propertiesService.getAccessiblePropertyIds(user);
      isHostOrStaff = accessible.has(booking.propertyId);
    }

    if (!isOwner && !isAdmin && !isHostOrStaff) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Access to this booking is denied');
    }

    const property = await repo.findPropertyByIdOrSlug(booking.propertyId);
    const map = new Map(property ? [[property.id, property]] : []);
    return enrichBooking(booking, map);
  }

  async function createBooking(user, body) {
    const property = await repo.findPropertyByIdOrSlug(body.propertyId);
    if (!property || property.status !== PROPERTY_STATUS.ACTIVE) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Accommodation is not available for booking');
    }

    if (property.ownerId === user.id) {
      throw new AppError(
        409,
        ERROR_CODES.SELF_BOOKING_NOT_ALLOWED,
        'Hosts cannot book their own property',
      );
    }

    const today = todayDateOnly();
    const nights = calculateNights(body.checkIn, body.checkOut);
    if (body.checkIn < today || nights <= 0) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        'Choose future stay dates with check-out after check-in',
      );
    }

    const rooms =
      Array.isArray(property.rooms) && property.rooms.length > 0
        ? property.rooms
        : [{ name: property.roomName || 'Entire accommodation', extraPrice: 0, maxGuests: property.capacity }];

    const room = rooms[body.roomIndex];
    if (!room) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Selected room type does not exist');
    }

    const maxRoomGuests = room.maxGuests || property.capacity;
    if (body.guests > property.capacity || body.guests > maxRoomGuests) {
      throw new AppError(
        400,
        ERROR_CODES.VALIDATION_ERROR,
        'Guest count exceeds room capacity',
      );
    }

    const nightlyRate = property.price + (Number(room.extraPrice) || 0);
    const total = nightlyRate * nights;
    const referenceCode = `MB-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

    const created = await repo.createBookingAtomic({
      referenceCode,
      propertyId: property.id,
      userId: user.id,
      guestName: body.guestName,
      guestEmail: body.guestEmail,
      specialRequest: body.specialRequest || '',
      checkIn: body.checkIn,
      checkOut: body.checkOut,
      guests: body.guests,
      roomIndex: body.roomIndex,
      roomLabel: room.name || property.roomName || 'Entire accommodation',
      nightlyRate,
      total,
      currency: CURRENCY,
      paymentMethod: body.paymentMethod || 'Card',
      status: BOOKING_STATUS.UPCOMING,
    });

    return enrichBooking(created, new Map([[property.id, property]]));
  }

  async function updateBooking(user, idOrRef, body) {
    const booking = await repo.findBookingByIdOrRef(idOrRef);
    if (!booking) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Booking not found');
    }

    const property = await repo.findPropertyByIdOrSlug(booking.propertyId);
    const currentStatus = deriveBookingStatus(booking);
    const isGuestOwner = booking.userId === user.id;
    const isAdmin = user.role === ROLES.ADMIN;
    const accessible = await propertiesService.getAccessiblePropertyIds(user);
    const isHostOrCoHost = accessible.has(booking.propertyId);

    if (body.action === 'cancel') {
      if (!isGuestOwner && !isAdmin) {
        throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Cannot cancel this reservation');
      }
      if (currentStatus !== BOOKING_STATUS.UPCOMING) {
        throw new AppError(
          422,
          ERROR_CODES.UNPROCESSABLE,
          'Only upcoming reservations can be cancelled',
        );
      }
      const updated = await repo.updateBooking(booking.id, { status: BOOKING_STATUS.CANCELLED });
      return enrichBooking(updated, new Map(property ? [[property.id, property]] : []));
    }

    if (body.action === 'change-dates') {
      if (!isGuestOwner) {
        throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Only the booking guest can change dates');
      }
      if (currentStatus !== BOOKING_STATUS.UPCOMING) {
        throw new AppError(
          422,
          ERROR_CODES.UNPROCESSABLE,
          'Only upcoming reservations can change dates',
        );
      }
      const nights = calculateNights(body.checkIn, body.checkOut);
      if (body.checkIn < todayDateOnly() || nights <= 0) {
        throw new AppError(
          400,
          ERROR_CODES.VALIDATION_ERROR,
          'Choose future stay dates with check-out after check-in',
        );
      }
      const updated = await repo.updateBooking(
        booking.id,
        {
          checkIn: body.checkIn,
          checkOut: body.checkOut,
          total: booking.nightlyRate * nights,
        },
        true,
      );
      return enrichBooking(updated, new Map(property ? [[property.id, property]] : []));
    }

    if (body.action === 'check-in' || body.action === 'check-out') {
      if (!isHostOrCoHost && !isAdmin) {
        throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Hosting access is required');
      }
      if (body.action === 'check-in') {
        const today = todayDateOnly();
        if (currentStatus !== BOOKING_STATUS.UPCOMING || booking.checkIn > today || booking.checkOut <= today) {
          throw new AppError(
            422,
            ERROR_CODES.UNPROCESSABLE,
            'Check-in is only available on or after arrival for upcoming reservations',
          );
        }
        const updated = await repo.updateBooking(booking.id, { status: BOOKING_STATUS.STAYING_NOW });
        return enrichBooking(updated, new Map(property ? [[property.id, property]] : []));
      }

      if (currentStatus !== BOOKING_STATUS.STAYING_NOW) {
        throw new AppError(
          422,
          ERROR_CODES.UNPROCESSABLE,
          'Check-out is only available for checked-in reservations',
        );
      }
      const updated = await repo.updateBooking(booking.id, { status: BOOKING_STATUS.COMPLETED });
      return enrichBooking(updated, new Map(property ? [[property.id, property]] : []));
    }

    throw new AppError(400, ERROR_CODES.BAD_REQUEST, 'Unsupported booking action');
  }

  return {
    listBookings,
    getBooking,
    createBooking,
    updateBooking,
  };
}
