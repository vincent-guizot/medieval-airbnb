import { ERROR_CODE_MAP } from '../constants/index.js';

export function errorMessageFor(error, fallback = 'Unable to complete your request.') {
  if (!error) return fallback;
  const code = error.code || error.error?.code;
  if (Array.isArray(error.details) && error.details.length > 0) {
    return error.details.map((d) => d.message).join(' ');
  }
  if (code && ERROR_CODE_MAP[code]) {
    return error.message && code !== 'INTERNAL_ERROR' ? error.message : ERROR_CODE_MAP[code];
  }
  if (typeof error.message === 'string' && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

export function toastMessageFor(error, fallback) {
  return errorMessageFor(error, fallback);
}
