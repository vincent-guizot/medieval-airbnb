import express from 'express';
import { AppError, sendPaginated, sendSuccess } from '../common/contract/response.js';
import { asyncHandler, validate } from '../common/middlewares/validate.js';
import {
  buildPagination,
  paginationQuerySchema,
  toOffsetLimit,
} from '../common/pagination/pagination.js';
import { ERROR_CODES } from '../constants/index.js';
import { calculateNights, maskName } from '../helpers/index.js';

function paginateAndFilter(items, query, searchText) {
  const term = String(query.q || '').trim().toLowerCase();
  const filtered = term ? items.filter((item) => searchText(item).toLowerCase().includes(term)) : items;

  const sort = String(query.sort || '-createdAt');
  const desc = sort.startsWith('-');
  const field = desc ? sort.slice(1) : sort;
  filtered.sort((a, b) => {
    const av = a[field] ?? a.createdAt ?? '';
    const bv = b[field] ?? b.createdAt ?? '';
    return desc ? String(bv).localeCompare(String(av)) : String(av).localeCompare(String(bv));
  });

  const { page, limit, offset } = toOffsetLimit(query);
  return {
    items: filtered.slice(offset, offset + limit),
    pagination: buildPagination({ page, limit, total: filtered.length }),
  };
}

function toPublicBookingDto(booking, propertyById) {
  const property = propertyById.get(booking.propertyId);
  return {
    id: booking.id,
    referenceCode: booking.referenceCode,
    propertyId: booking.propertyId,
    propertyName: property?.name || null,
    roomIndex: booking.roomIndex,
    roomLabel: booking.roomLabel,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    guests: booking.guests,
    nights: calculateNights(booking.checkIn, booking.checkOut),
    nightlyRate: booking.nightlyRate,
    total: booking.total,
    currency: booking.currency,
    status: booking.status,
    guestDisplayName: maskName(booking.guestName || 'Guest'),
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
  };
}

function toPublicInvitationDto(invitation, userById) {
  const host = userById.get(invitation.hostId);
  const member = userById.get(invitation.memberId);
  return {
    id: invitation.id,
    propertyId: invitation.propertyId,
    status: invitation.status,
    hostDisplayName: maskName(host?.name || 'Host'),
    memberDisplayName: maskName(member?.name || 'Member'),
    createdAt: invitation.createdAt,
    updatedAt: invitation.updatedAt,
  };
}

function toPublicFavoriteDto(favorite) {
  return {
    id: favorite.id,
    userId: favorite.userId,
    propertyId: favorite.propertyId,
    createdAt: favorite.createdAt,
  };
}

export function createPublicResourcesRouter({ repo }) {
  const router = express.Router();

  router.get(
    '/bookings',
    validate(paginationQuerySchema, 'query'),
    asyncHandler(async (req, res) => {
      const [bookings, properties] = await Promise.all([
        repo.listBookings(),
        repo.listProperties(),
      ]);
      const propertyById = new Map(properties.map((p) => [p.id, p]));
      const mapped = bookings.map((b) => toPublicBookingDto(b, propertyById));
      const { items, pagination } = paginateAndFilter(
        mapped,
        req.valid.query,
        (b) => `${b.referenceCode} ${b.propertyName || ''} ${b.status} ${b.guestDisplayName}`,
      );
      return sendPaginated(res, items, pagination);
    }),
  );

  router.get(
    '/bookings/:id',
    asyncHandler(async (req, res) => {
      const [booking, properties] = await Promise.all([
        repo.findBookingByIdOrRef(req.params.id),
        repo.listProperties(),
      ]);
      if (!booking) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Booking not found');
      }
      const propertyById = new Map(properties.map((p) => [p.id, p]));
      return sendSuccess(res, toPublicBookingDto(booking, propertyById));
    }),
  );

  router.get(
    '/invitations',
    validate(paginationQuerySchema, 'query'),
    asyncHandler(async (req, res) => {
      const [invitations, users] = await Promise.all([
        repo.listInvitations(),
        repo.listUsers(),
      ]);
      const userById = new Map(users.map((u) => [u.id, u]));
      const mapped = invitations.map((inv) => toPublicInvitationDto(inv, userById));
      const { items, pagination } = paginateAndFilter(
        mapped,
        req.valid.query,
        (i) => `${i.status} ${i.hostDisplayName} ${i.memberDisplayName}`,
      );
      return sendPaginated(res, items, pagination);
    }),
  );

  router.get(
    '/invitations/:id',
    asyncHandler(async (req, res) => {
      const [invitation, users] = await Promise.all([
        repo.findInvitationById(req.params.id),
        repo.listUsers(),
      ]);
      if (!invitation) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Invitation not found');
      }
      const userById = new Map(users.map((u) => [u.id, u]));
      return sendSuccess(res, toPublicInvitationDto(invitation, userById));
    }),
  );

  router.get(
    '/favorites',
    validate(paginationQuerySchema, 'query'),
    asyncHandler(async (req, res) => {
      const favorites = await repo.listFavorites();
      const mapped = favorites.map(toPublicFavoriteDto);
      const { items, pagination } = paginateAndFilter(
        mapped,
        req.valid.query,
        (f) => `${f.propertyId} ${f.userId}`,
      );
      return sendPaginated(res, items, pagination);
    }),
  );

  router.get(
    '/favorites/:id',
    asyncHandler(async (req, res) => {
      const favorite = await repo.findFavoriteById(req.params.id);
      if (!favorite) {
        throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Favorite not found');
      }
      return sendSuccess(res, toPublicFavoriteDto(favorite));
    }),
  );

  router.get(
    '/settings',
    asyncHandler(async (_req, res) => {
      const settings = await repo.getAppSettings();
      return sendSuccess(res, {
        name: settings.name,
        tagline: settings.tagline,
        description: settings.description,
        timezone: settings.timezone,
        format: settings.format,
        notifications: settings.notifications,
        density: settings.density,
      });
    }),
  );

  return router;
}
