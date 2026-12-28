import { ERROR_CODES } from '../../constants/index.js';
import { AppError, sendError } from '../contract/response.js';

export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, ERROR_CODES.NOT_FOUND, 'Route not found'));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details,
    });
  }

  if (err?.name === 'ZodError' && Array.isArray(err.issues)) {
    return sendError(res, {
      statusCode: 400,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: 'Validation failed',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err?.name === 'SequelizeUniqueConstraintError') {
    const details = Array.isArray(err.errors)
      ? err.errors.map((e) => ({ path: e.path || 'field', message: 'Value must be unique' }))
      : null;
    return sendError(res, {
      statusCode: 409,
      code: ERROR_CODES.CONFLICT,
      message: 'Resource already exists',
      details,
    });
  }

  if (err?.name === 'SequelizeValidationError') {
    const details = Array.isArray(err.errors)
      ? err.errors.map((e) => ({ path: e.path || 'field', message: e.message }))
      : null;
    return sendError(res, {
      statusCode: 400,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: 'Validation failed',
      details,
    });
  }

  if (err?.name === 'SequelizeForeignKeyConstraintError') {
    return sendError(res, {
      statusCode: 409,
      code: ERROR_CODES.CONFLICT,
      message: 'Related resource constraint violated',
    });
  }

  if (err?.type === 'entity.too.large') {
    return sendError(res, {
      statusCode: 413,
      code: ERROR_CODES.PAYLOAD_TOO_LARGE,
      message: 'Request payload is too large',
    });
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return sendError(res, {
      statusCode: 400,
      code: ERROR_CODES.BAD_REQUEST,
      message: 'Invalid JSON request body',
    });
  }

  return sendError(res, {
    statusCode: 500,
    code: ERROR_CODES.INTERNAL_ERROR,
    message: 'Internal server error',
    details: null,
  });
}
