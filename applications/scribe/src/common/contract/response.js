import { ERROR_CODES } from '../../constants/index.js';

export class AppError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function buildEnvelope(res, { success, message, data = null, meta = null, error = null }) {
  return {
    success,
    message,
    data,
    meta,
    error,
    requestId: res.req?.requestId || res.getHeader('X-Request-Id') || 'req_unknown',
  };
}

export function sendSuccess(res, data = null, message = 'OK', statusCode = 200, meta = null) {
  return res.status(statusCode).json(
    buildEnvelope(res, {
      success: true,
      message,
      data,
      meta,
      error: null,
    }),
  );
}

export function sendCreated(res, data = null, message = 'Created') {
  return sendSuccess(res, data, message, 201, null);
}

export function sendPaginated(res, items, pagination, message = 'OK') {
  return sendSuccess(res, items, message, 200, { pagination });
}

export function sendDeleted(res, message = 'Deleted') {
  return sendSuccess(res, null, message, 200, null);
}

export function sendError(
  res,
  {
    statusCode = 500,
    code = ERROR_CODES.INTERNAL_ERROR,
    message = 'Internal server error',
    details = null,
  } = {},
) {
  return res.status(statusCode).json(
    buildEnvelope(res, {
      success: false,
      message,
      data: null,
      meta: null,
      error: {
        code,
        details,
      },
    }),
  );
}
