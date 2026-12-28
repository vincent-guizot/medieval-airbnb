export const ROUTES = Object.freeze({
  HOME: '/',
  SEARCH: '/search',
  STAY_DETAIL: (slug) => `/stays/${encodeURIComponent(slug)}`,
  LOGIN: '/login',
  REGISTER: '/register',
  CHECKOUT: '/checkout',
  BOOKINGS: '/bookings',
  BOOKING_DETAIL: (ref) => `/bookings/${encodeURIComponent(ref)}`,
  PROFILE: '/profile',
  INVITATIONS: '/invitations',
  HOSTING: '/hosting',
  HOSTING_PROPERTY: (slug) => `/hosting/properties/${encodeURIComponent(slug)}`,
  HOSTING_RESERVATIONS: '/hosting/reservations',
  ADMIN: '/admin',
  ADMIN_PROPERTIES: '/admin/properties',
  ADMIN_BOOKINGS: '/admin/bookings',
  ADMIN_USERS: '/admin/users',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_SETTINGS: '/admin/settings',
});

export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  HOST: 'HOST',
  CO_HOST: 'CO_HOST',
  MEMBER: 'MEMBER',
});

export const ROLE_LABELS = Object.freeze({
  ADMIN: 'Admin',
  HOST: 'Host',
  CO_HOST: 'Co-host',
  MEMBER: 'Member',
});

export const CATEGORIES = Object.freeze([
  'Hotel',
  'Inn',
  'Villas',
  'Apartment',
  'Cabins',
  'Lodge',
  'Resort',
  'Manor',
  'Château',
  'Castle',
]);

export const AMENITIES = Object.freeze([
  'Wi-Fi',
  'Breakfast',
  'Parking',
  'Fireplace',
  'Pool',
  'Garden',
]);

export const PAYMENT_METHODS = Object.freeze([
  { id: 'Card', label: 'Card', icons: ['visa', 'mastercard', 'jcb'] },
  { id: 'Bank transfer', label: 'Bank transfer', icons: ['bca', 'mandiri', 'bri'] },
  { id: 'Digital wallet', label: 'Digital wallet', icons: ['gopay', 'ovo', 'dana', 'shopeepay'] },
  { id: 'QRIS', label: 'QRIS', icons: ['qris'] },
]);

export const BOOKING_FILTERS = Object.freeze([
  'All',
  'Upcoming',
  'Staying now',
  'Completed',
  'Cancelled',
]);

export const ERROR_CODE_MAP = Object.freeze({
  VALIDATION_ERROR: 'Please review the highlighted fields and try again.',
  BAD_REQUEST: 'The request could not be processed.',
  UNAUTHORIZED: 'Please sign in to continue.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  ACCOUNT_SUSPENDED: 'This account is currently suspended.',
  NOT_FOUND: 'The requested item could not be found.',
  CONFLICT: 'This action conflicts with existing data.',
  ROOM_UNAVAILABLE: 'That room or date range is no longer available.',
  SELF_BOOKING_NOT_ALLOWED: 'Hosts cannot reserve their own property.',
  INVITATION_EXISTS: 'An active or pending invitation already exists for this member.',
  UNPROCESSABLE: 'This action is not available in the current state.',
  RATE_LIMITED: 'Too many requests. Please wait a moment and retry.',
  INTERNAL_ERROR: 'Something went wrong on the server. Please try again.',
});
