import jwt from 'jsonwebtoken';
import { ERROR_CODES } from '../../constants/index.js';
import { AppError } from '../contract/response.js';

function extractBearerToken(req) {
  const header = req.get('Authorization');
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  if (!match) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Invalid authorization header format');
  }
  return match[1];
}

export function createAuthMiddlewares({ env, findUserById }) {
  async function verifyAccessToken(token) {
    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Invalid or expired access token');
    }

    if (!payload || typeof payload !== 'object' || !payload.sub || !payload.role) {
      throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Malformed token payload');
    }

    if (findUserById) {
      const liveUser = await findUserById(payload.sub);
      if (!liveUser) {
        throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Account no longer exists');
      }
      if (liveUser.suspended) {
        throw new AppError(403, ERROR_CODES.ACCOUNT_SUSPENDED, 'This account is suspended');
      }
      return { id: liveUser.id, role: liveUser.role };
    }

    return { id: payload.sub, role: payload.role };
  }

  async function optionalAuth(req, _res, next) {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        req.user = null;
        return next();
      }
      req.user = await verifyAccessToken(token);
      return next();
    } catch (err) {
      return next(err);
    }
  }

  async function auth(req, _res, next) {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required');
      }
      req.user = await verifyAccessToken(token);
      return next();
    } catch (err) {
      return next(err);
    }
  }

  function requireRoles(...allowedRoles) {
    const flatRoles = allowedRoles.flat();
    return function roleGuard(req, _res, next) {
      if (!req.user) {
        return next(new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required'));
      }
      if (!flatRoles.includes(req.user.role)) {
        return next(new AppError(403, ERROR_CODES.FORBIDDEN, 'Insufficient role permissions'));
      }
      return next();
    };
  }

  return {
    optionalAuth,
    auth,
    requireRoles,
  };
}
