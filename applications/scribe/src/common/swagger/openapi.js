export function buildOpenApiSpec({ appName = 'medieval-airbnb', version = '1.0.0' } = {}) {
  const envelopeSchema = {
    type: 'object',
    required: ['success', 'message', 'data', 'meta', 'error', 'requestId'],
    properties: {
      success: { type: 'boolean' },
      message: { type: 'string' },
      data: { nullable: true },
      meta: { nullable: true },
      error: {
        nullable: true,
        type: 'object',
        properties: {
          code: { type: 'string' },
          details: { nullable: true },
        },
      },
      requestId: { type: 'string' },
    },
  };

  const okResponse = (description = 'OK') => ({
    200: {
      description,
      content: { 'application/json': { schema: envelopeSchema } },
    },
  });

  return {
    openapi: '3.0.3',
    info: {
      title: `${appName} API (Scribe)`,
      version,
      description: 'Express 5 + Sequelize 6 + PostgreSQL 17 API following the Lighthouse response contract.',
    },
    servers: [{ url: '/' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Envelope: envelopeSchema,
      },
    },
    paths: {
      '/': { get: { tags: ['API'], summary: 'API metadata', responses: okResponse() } },
      '/health': { get: { tags: ['Observability'], summary: 'Application and database health', responses: okResponse() } },
      '/version': { get: { tags: ['Observability'], summary: 'Version metadata', responses: okResponse() } },
      '/public': { get: { tags: ['Observability'], summary: 'Public server metadata', responses: okResponse() } },
      '/stats': { get: { tags: ['Observability'], summary: 'Aggregate counts and latest timestamps (no PII)', responses: okResponse() } },
      '/monitoring': {
        get: {
          tags: ['Observability'],
          summary: 'Node, memory, and database latency',
          responses: okResponse(),
        },
      },
      '/activities': {
        get: {
          tags: ['Observability'],
          summary: 'Merged latest 30 activities',
          responses: okResponse(),
        },
      },
      '/public/properties': {
        get: { tags: ['Public Catalog'], summary: 'Paginated active stays (zero PII)', responses: okResponse() },
      },
      '/public/properties/{id}': {
        get: {
          tags: ['Public Catalog'],
          summary: 'Single active stay detail by UUID or slug',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/public/bookings': {
        get: { tags: ['Public Resources'], summary: 'Paginated bookings (zero PII)', responses: okResponse() },
      },
      '/public/bookings/{id}': {
        get: {
          tags: ['Public Resources'],
          summary: 'Single booking by UUID or reference code (zero PII)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/public/invitations': {
        get: { tags: ['Public Resources'], summary: 'Paginated co-host invitations (zero PII)', responses: okResponse() },
      },
      '/public/invitations/{id}': {
        get: {
          tags: ['Public Resources'],
          summary: 'Single co-host invitation by UUID (zero PII)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/public/favorites': {
        get: { tags: ['Public Resources'], summary: 'Paginated favorites (zero PII)', responses: okResponse() },
      },
      '/public/favorites/{id}': {
        get: {
          tags: ['Public Resources'],
          summary: 'Single favorite by UUID (zero PII)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/public/settings': {
        get: { tags: ['Public Resources'], summary: 'Public platform settings', responses: okResponse() },
      },
      '/auth/register': { post: { tags: ['Auth'], summary: 'Register a MEMBER account', responses: okResponse('Created') } },
      '/auth/login': { post: { tags: ['Auth'], summary: 'Sign in with email and password', responses: okResponse() } },
      '/auth/refresh': { post: { tags: ['Auth'], summary: 'Rotate refresh token and issue access token', responses: okResponse() } },
      '/auth/logout': { post: { tags: ['Auth'], summary: 'Revoke refresh token', responses: okResponse() } },
      '/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Current signed-in user profile',
          security: [{ bearerAuth: [] }],
          responses: okResponse(),
        },
      },
      '/properties': {
        get: {
          tags: ['Properties'],
          summary: 'List properties managed by HOST, CO_HOST, or ADMIN',
          security: [{ bearerAuth: [] }],
          responses: okResponse(),
        },
      },
      '/properties/{id}': {
        get: {
          tags: ['Properties'],
          summary: 'Managed property detail',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
        patch: {
          tags: ['Properties'],
          summary: 'Update property information, pricing, capacity, or status (HOST owner / ADMIN)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/properties/{id}/availability': {
        put: {
          tags: ['Properties'],
          summary: 'Block or unblock availability dates (HOST owner / active CO_HOST)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/bookings': {
        get: {
          tags: ['Bookings'],
          summary: 'List personal, hosting, or admin bookings',
          security: [{ bearerAuth: [] }],
          responses: okResponse(),
        },
        post: {
          tags: ['Bookings'],
          summary: 'Create reservation with atomic double-booking protection and simulated payment',
          security: [{ bearerAuth: [] }],
          responses: okResponse('Created'),
        },
      },
      '/bookings/{id}': {
        get: {
          tags: ['Bookings'],
          summary: 'Get reservation detail by UUID or reference code',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
        patch: {
          tags: ['Bookings'],
          summary: 'Cancel, change dates, check in, or check out reservation',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/favorites': {
        get: { tags: ['Favorites'], summary: 'List saved stays', security: [{ bearerAuth: [] }], responses: okResponse() },
        post: { tags: ['Favorites'], summary: 'Save a stay', security: [{ bearerAuth: [] }], responses: okResponse('Created') },
      },
      '/favorites/{propertyId}': {
        delete: {
          tags: ['Favorites'],
          summary: 'Remove saved stay (returns HTTP 200 with data: null)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'propertyId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/invitations': {
        get: { tags: ['Invitations'], summary: 'List received or property co-host invitations', security: [{ bearerAuth: [] }], responses: okResponse() },
        post: { tags: ['Invitations'], summary: 'Invite a member as Co-host (HOST owner)', security: [{ bearerAuth: [] }], responses: okResponse('Created') },
      },
      '/invitations/{id}': {
        patch: {
          tags: ['Invitations'],
          summary: 'Accept or decline co-host invitation',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
        delete: {
          tags: ['Invitations'],
          summary: 'Revoke co-host invitation (returns HTTP 200 with data: null)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/users': {
        get: { tags: ['Users'], summary: 'List users (ADMIN)', security: [{ bearerAuth: [] }], responses: okResponse() },
      },
      '/users/me': {
        patch: { tags: ['Users'], summary: 'Update current user profile', security: [{ bearerAuth: [] }], responses: okResponse() },
      },
      '/users/{id}': {
        patch: {
          tags: ['Users'],
          summary: 'Verify, suspend, or promote user to HOST (ADMIN)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: okResponse(),
        },
      },
      '/settings': {
        get: { tags: ['Settings'], summary: 'Get platform settings and dashboard summary (ADMIN)', security: [{ bearerAuth: [] }], responses: okResponse() },
        patch: { tags: ['Settings'], summary: 'Update platform settings (ADMIN)', security: [{ bearerAuth: [] }], responses: okResponse() },
      },
    },
  };
}
