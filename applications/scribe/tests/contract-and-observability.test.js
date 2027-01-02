import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/common/config/env.js';
import { createMemoryRepository } from '../src/database/repository.js';

const TEST_ENV = loadEnv({
  NODE_ENV: 'test',
  PORT: '3555',
  CORS_ORIGIN: 'http://localhost:5555',
  APP_NAME: 'medieval-airbnb',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:1000/app_db_test',
  DIRECT_URL: 'postgresql://postgres:postgres@localhost:1000/app_db_test',
  JWT_SECRET: 'test-jwt-secret-with-at-least-32-characters-1234',
  BCRYPT_ROUNDS: '4',
});

async function startTestServer(repo) {
  const app = createApp({ env: TEST_ENV, repo });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('Observability, envelope keys, X-Request-Id, 404, and Swagger spec', async () => {
  const repo = createMemoryRepository({ healthy: true });
  const srv = await startTestServer(repo);

  try {
    // 1. /health when UP
    const healthRes = await fetch(`${srv.baseUrl}/health`, {
      headers: { 'X-Request-Id': 'req_custom_test_1' },
    });
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-request-id'), 'req_custom_test_1');
    const healthBody = await healthRes.json();
    assert.deepEqual(Object.keys(healthBody), [
      'success',
      'message',
      'data',
      'meta',
      'error',
      'requestId',
    ]);
    assert.equal(healthBody.success, true);
    assert.equal(healthBody.requestId, 'req_custom_test_1');
    assert.equal(healthBody.data.status, 'UP');
    assert.equal(healthBody.data.database, 'CONNECTED');
    assert.equal(healthBody.data.application, 'medieval-airbnb');

    // 2. /health returns HTTP 200 even when database is DOWN
    repo.setHealthy(false);
    const downRes = await fetch(`${srv.baseUrl}/health`);
    assert.equal(downRes.status, 200);
    const downBody = await downRes.json();
    assert.equal(downBody.data.status, 'DOWN');
    assert.equal(downBody.data.database, 'DISCONNECTED');
    repo.setHealthy(true);

    // 3. /version and /public
    const verRes = await fetch(`${srv.baseUrl}/version`);
    assert.equal(verRes.status, 200);
    const verBody = await verRes.json();
    assert.equal(verBody.data.name, 'medieval-airbnb');

    const pubRes = await fetch(`${srv.baseUrl}/public`);
    assert.equal(pubRes.status, 200);
    const pubBody = await pubRes.json();
    assert.equal(pubBody.data.docsUrl, '/api');

    // 4. /stats, /monitoring, and /activities are open (no auth)
    const statsRes = await fetch(`${srv.baseUrl}/stats`);
    assert.equal(statsRes.status, 200);
    const statsBody = await statsRes.json();
    assert.equal(statsBody.data.application.name, 'medieval-airbnb');
    assert.equal(typeof statsBody.data.properties.total, 'number');
    assert.equal(typeof statsBody.data.bookings.total, 'number');
    assert.equal(typeof statsBody.data.users.total, 'number');
    assert.equal(JSON.stringify(statsBody.data).includes('"email"'), false);

    const monAnon = await fetch(`${srv.baseUrl}/monitoring`);
    assert.equal(monAnon.status, 200);
    const monAnonBody = await monAnon.json();
    assert.equal(monAnonBody.data.database.status, 'CONNECTED');

    const actAnon = await fetch(`${srv.baseUrl}/activities`);
    assert.equal(actAnon.status, 200);
    const actAnonBody = await actAnon.json();
    assert.ok(Array.isArray(actAnonBody.data));

    // 5. Public catalog & resources contain zero PII (no email key) and pagination metadata
    const catRes = await fetch(`${srv.baseUrl}/public/properties?page=1&limit=5`);
    assert.equal(catRes.status, 200);
    const catBody = await catRes.json();
    assert.equal(catBody.data.length, 5);
    assert.equal(catBody.meta.pagination.page, 1);
    assert.equal(catBody.meta.pagination.limit, 5);
    assert.equal(catBody.meta.pagination.hasNextPage, true);
    assert.equal(JSON.stringify(catBody.data).includes('"email"'), false);
    assert.equal(catBody.data[0].hostDisplayName, 'Lord A.');

    for (const p of ['/public/bookings', '/public/invitations', '/public/favorites']) {
      const r = await fetch(`${srv.baseUrl}${p}`);
      assert.equal(r.status, 200, p);
      const body = await r.json();
      assert.ok(Array.isArray(body.data), p);
      assert.ok(body.meta?.pagination, p);
      assert.equal(JSON.stringify(body.data).includes('"email"'), false);
      assert.equal((await fetch(`${srv.baseUrl}${p}/does-not-exist`)).status, 404);
    }
    const pubSettings = await fetch(`${srv.baseUrl}/public/settings`);
    assert.equal(pubSettings.status, 200);
    assert.equal(JSON.stringify(await pubSettings.json()).includes('"email"'), false);

    // 6. Unknown route & removed /api/* aliases return 404 NOT_FOUND (zero redundancy)
    const missingRes = await fetch(`${srv.baseUrl}/does-not-exist`);
    assert.equal(missingRes.status, 404);
    const missingBody = await missingRes.json();
    assert.equal(missingBody.error.code, 'NOT_FOUND');
    assert.equal((await fetch(`${srv.baseUrl}/api/health`)).status, 404);
    assert.equal((await fetch(`${srv.baseUrl}/api/docs/`)).status, 404);

    // 7. Root info, Swagger UI ONLY at /api, and /openapi.json list routes
    const rootRes = await fetch(`${srv.baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.equal((await rootRes.json()).data.docsUrl, '/api');
    const swaggerRes = await fetch(`${srv.baseUrl}/api`, { redirect: 'manual' });
    assert.equal(swaggerRes.status, 200);
    assert.match(await swaggerRes.text(), /\.\/api\/swagger-ui\.css/);
    const swaggerSlashRes = await fetch(`${srv.baseUrl}/api/`, { redirect: 'manual' });
    assert.equal(swaggerSlashRes.status, 200);
    assert.match(await swaggerSlashRes.text(), /\.\/swagger-ui\.css/);
    const docsRes = await fetch(`${srv.baseUrl}/openapi.json`);
    assert.equal(docsRes.status, 200);
    const spec = await docsRes.json();
    assert.ok(spec.paths['/health']);
    assert.ok(spec.paths['/stats']);
    assert.ok(spec.paths['/monitoring']);
    assert.ok(spec.paths['/activities']);
    assert.ok(spec.paths['/public/bookings']);
    assert.ok(spec.paths['/public/invitations']);
    assert.ok(spec.paths['/public/favorites']);
    assert.ok(spec.paths['/public/settings']);
    assert.ok(spec.paths['/auth/login']);
    assert.ok(spec.paths['/bookings']);
    assert.equal(spec.paths['/monitoring'].get.security, undefined);
    assert.equal(spec.paths['/activities'].get.security, undefined);
  } finally {
    await srv.close();
  }
});

test('Environment validation rejects missing or short JWT_SECRET', () => {
  assert.throws(
    () =>
      loadEnv({
        NODE_ENV: 'test',
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:1000/app_db',
        JWT_SECRET: 'too-short',
      }),
    /JWT_SECRET/,
  );
});
