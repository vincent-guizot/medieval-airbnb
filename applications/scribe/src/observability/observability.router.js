import express from 'express';
import { ERROR_CODES } from '../constants/index.js';
import { toIsoUtc } from '../helpers/index.js';
import { AppError, sendSuccess } from '../common/contract/response.js';
import { asyncHandler } from '../common/middlewares/validate.js';

export function allowRoles(roles, getRole = (req) => req.user?.role) {
  const permitted = new Set(roles);
  return function checkObservabilityAccess(req, _res, next) {
    const role = getRole(req);
    if (!role) {
      return next(new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required'));
    }
    if (!permitted.has(role)) {
      return next(new AppError(403, ERROR_CODES.FORBIDDEN, 'Insufficient role permissions'));
    }
    return next();
  };
}

export function allowAll(_req, _res, next) {
  next();
}

export function createObservabilityRouter({
  name = 'app',
  type = 'MARKETPLACE',
  version = '1.0.0',
  commit = 'local',
  environment = 'development',
  docsUrl = '/api',
  checkDatabase,
  getStats,
  activitySources = [],
  access,
} = {}) {
  if (typeof access !== 'function') {
    throw new Error('createObservabilityRouter requires an explicit access middleware function');
  }

  const router = express.Router();

  router.get(
    '/health',
    asyncHandler(async (_req, res) => {
      let connected = false;
      if (typeof checkDatabase === 'function') {
        try {
          await checkDatabase();
          connected = true;
        } catch {
          connected = false;
        }
      }

      return sendSuccess(res, {
        status: connected ? 'UP' : 'DOWN',
        application: name,
        database: connected ? 'CONNECTED' : 'DISCONNECTED',
        version,
        timestamp: toIsoUtc(),
        uptime: Math.floor(process.uptime()),
      });
    }),
  );

  router.get('/version', (_req, res) =>
    sendSuccess(res, {
      name,
      type,
      version,
      commit,
    }),
  );

  router.get('/public', (_req, res) =>
    sendSuccess(res, {
      name,
      environment,
      docsUrl,
      serverTime: toIsoUtc(),
    }),
  );

  router.get(
    '/stats',
    asyncHandler(async (_req, res) => {
      const stats = typeof getStats === 'function' ? await getStats() : {};
      return sendSuccess(res, {
        application: { name, type },
        ...stats,
      });
    }),
  );

  router.get(
    '/monitoring',
    access,
    asyncHandler(async (_req, res) => {
      const start = performance.now();
      let dbStatus = 'DISCONNECTED';
      if (typeof checkDatabase === 'function') {
        try {
          await checkDatabase();
          dbStatus = 'CONNECTED';
        } catch {
          dbStatus = 'DISCONNECTED';
        }
      }
      const latency = Math.round((performance.now() - start) * 100) / 100;
      const mem = process.memoryUsage();

      return sendSuccess(res, {
        application: name,
        node: {
          version: process.version,
          uptime: Math.floor(process.uptime()),
          platform: process.platform,
          environment,
        },
        memory: {
          rss: mem.rss,
          heapTotal: mem.heapTotal,
          heapUsed: mem.heapUsed,
          external: mem.external,
        },
        database: {
          status: dbStatus,
          latency,
        },
        response: {
          generatedAt: toIsoUtc(),
        },
      });
    }),
  );

  router.get(
    '/activities',
    access,
    asyncHandler(async (_req, res) => {
      const collected = [];
      for (const source of activitySources) {
        if (!source || typeof source.collect !== 'function') continue;
        const rows = await source.collect(5);
        if (Array.isArray(rows)) {
          for (const row of rows.slice(0, 5)) {
            collected.push({
              ...row,
              createdAt: toIsoUtc(row.createdAt),
              application: name,
            });
          }
        }
      }

      collected.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      return sendSuccess(res, collected.slice(0, 30));
    }),
  );

  return router;
}
