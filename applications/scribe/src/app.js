import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { loadEnv } from './common/config/env.js';
import { createAuthMiddlewares } from './common/middlewares/auth.js';
import { errorHandler, notFoundHandler } from './common/middlewares/error-handler.js';
import { requestId } from './common/middlewares/request-id.js';
import { buildOpenApiSpec } from './common/swagger/openapi.js';
import { ROLES } from './constants/index.js';
import { createSequelizeRepository } from './database/repository.js';
import { getDatabase } from './database/sequelize.js';
import { createAuthController } from './modules/auth/auth.controller.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createAuthService } from './modules/auth/auth.service.js';
import { createBookingsController } from './modules/bookings/bookings.controller.js';
import { createBookingsRouter } from './modules/bookings/bookings.routes.js';
import { createBookingsService } from './modules/bookings/bookings.service.js';
import { createFavoritesController } from './modules/favorites/favorites.controller.js';
import { createFavoritesRouter } from './modules/favorites/favorites.routes.js';
import { createFavoritesService } from './modules/favorites/favorites.service.js';
import { createInvitationsController } from './modules/invitations/invitations.controller.js';
import { createInvitationsRouter } from './modules/invitations/invitations.routes.js';
import { createInvitationsService } from './modules/invitations/invitations.service.js';
import { createPropertiesController } from './modules/properties/properties.controller.js';
import { createPropertiesRouter } from './modules/properties/properties.routes.js';
import { createPropertiesService } from './modules/properties/properties.service.js';
import { createPublicPropertiesController } from './modules/public-properties/public-properties.controller.js';
import { createPublicPropertiesRouter } from './modules/public-properties/public-properties.routes.js';
import { createPublicPropertiesService } from './modules/public-properties/public-properties.service.js';
import { createSettingsController } from './modules/settings/settings.controller.js';
import { createSettingsRouter } from './modules/settings/settings.routes.js';
import { createSettingsService } from './modules/settings/settings.service.js';
import { createUsersController } from './modules/users/users.controller.js';
import { createUsersRouter } from './modules/users/users.routes.js';
import { createUsersService } from './modules/users/users.service.js';
import { createActivitySources } from './observability/activity-sources.js';
import { allowRoles, createObservabilityRouter } from './observability/observability.router.js';

export function createApp({ env: customEnv = null, repo: customRepo = null } = {}) {
  const env = customEnv || loadEnv();
  const repo = customRepo || createSequelizeRepository(getDatabase(env.DATABASE_URL));

  const app = express();
  app.disable('x-powered-by');

  // 1. requestId MUST run first (FR-003)
  app.use(requestId);
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((s) => s.trim()),
      credentials: true,
      exposedHeaders: ['X-Request-Id'],
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  const { optionalAuth, auth, requireRoles } = createAuthMiddlewares({
    env,
    findUserById: (id) => repo.findUserById(id),
  });

  // Swagger documentation at /api/docs (FR-020)
  const openApiSpec = buildOpenApiSpec({ appName: env.APP_NAME, version: env.APP_VERSION });
  if (env.SWAGGER_ENABLED) {
    app.get('/api/docs.json', (_req, res) => res.json(openApiSpec));
    app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  }

  // Services
  const authService = createAuthService({ repo, env });
  const publicPropertiesService = createPublicPropertiesService({ repo });
  const propertiesService = createPropertiesService({ repo });
  const bookingsService = createBookingsService({ repo, propertiesService });
  const favoritesService = createFavoritesService({ repo });
  const invitationsService = createInvitationsService({ repo, propertiesService });
  const usersService = createUsersService({ repo });
  const settingsService = createSettingsService({ repo });

  // Observability under /api (FR-005, FR-006)
  app.use(
    '/api',
    optionalAuth,
    createObservabilityRouter({
      name: env.APP_NAME,
      type: env.APP_TYPE,
      version: env.APP_VERSION,
      commit: env.APP_COMMIT,
      environment: env.NODE_ENV,
      docsUrl: '/api/docs',
      checkDatabase: () => repo.checkDatabase(),
      activitySources: createActivitySources(repo),
      access: allowRoles([ROLES.ADMIN], (req) => req.user?.role),
    }),
  );

  // Open public catalog routes (FR-007: zero PII)
  app.use(
    '/api/public/properties',
    createPublicPropertiesRouter({
      controller: createPublicPropertiesController(publicPropertiesService),
    }),
  );

  // Auth & domain routes
  app.use(
    '/api/auth',
    createAuthRouter({
      controller: createAuthController(authService),
      auth,
    }),
  );
  app.use(
    '/api/properties',
    createPropertiesRouter({
      controller: createPropertiesController(propertiesService),
      auth,
    }),
  );
  app.use(
    '/api/bookings',
    createBookingsRouter({
      controller: createBookingsController(bookingsService),
      auth,
    }),
  );
  app.use(
    '/api/favorites',
    createFavoritesRouter({
      controller: createFavoritesController(favoritesService),
      auth,
    }),
  );
  app.use(
    '/api/invitations',
    createInvitationsRouter({
      controller: createInvitationsController(invitationsService),
      auth,
    }),
  );
  app.use(
    '/api/users',
    createUsersRouter({
      controller: createUsersController(usersService),
      auth,
      requireRoles,
    }),
  );
  app.use(
    '/api/settings',
    createSettingsRouter({
      controller: createSettingsController(settingsService),
      auth,
      requireRoles,
    }),
  );

  // Unknown routes -> 404 NOT_FOUND; errorHandler MUST run last
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
