import { ERROR_CODES } from '../../constants/index.js';
import { AppError } from '../contract/response.js';

export function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function validate(schema, where = 'body') {
  return function validationMiddleware(req, _res, next) {
    const source = req[where] ?? {};
    const parsed = schema.safeParse(source);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        path: issue.path.join('.') || where,
        message: issue.message,
      }));
      return next(new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Validation failed', details));
    }

    req.valid = req.valid || {};
    req.valid[where] = parsed.data;
    return next();
  };
}
