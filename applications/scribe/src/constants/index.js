export const ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
  UNPROCESSABLE: 'UNPROCESSABLE',
  RATE_LIMITED: 'RATE_LIMITED',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  ROOM_UNAVAILABLE: 'ROOM_UNAVAILABLE',
  ACCOUNT_SUSPENDED: 'ACCOUNT_SUSPENDED',
  SELF_BOOKING_NOT_ALLOWED: 'SELF_BOOKING_NOT_ALLOWED',
  INVITATION_EXISTS: 'INVITATION_EXISTS',
});

export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
  HOST: 'HOST',
  CO_HOST: 'CO_HOST',
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));

export const PAGINATION_DEFAULTS = Object.freeze({
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
  DEFAULT_SORT: '-createdAt',
});

export const PROPERTY_STATUS = Object.freeze({
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  DRAFT: 'Draft',
});

export const BOOKING_STATUS = Object.freeze({
  UPCOMING: 'Upcoming',
  STAYING_NOW: 'Staying now',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
});

export const INVITATION_STATUS = Object.freeze({
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
  REVOKED: 'Revoked',
});

export const CURRENCY = 'IDR';
