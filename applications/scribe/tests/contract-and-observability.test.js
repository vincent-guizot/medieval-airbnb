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
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:2555/app_db_test',
  DIRECT_URL: 'postgresql://postgres:postgres@localhost:2555/app_db_test',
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
    // 1. /api/health when UP
    const healthRes = await fetch(`${srv.baseUrl}/api/health`, {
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

    // 2. /api/health returns HTTP 200 even when database is DOWN
    repo.setHealthy(false);
    const downRes = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(downRes.status, 200);
    const downBody = await downRes.json();
    assert.equal(downBody.data.status, 'DOWN');
    assert.equal(downBody.data.database, 'DISCONNECTED');
    repo.setHealthy(true);

    // 3. /api/version and /api/public
    const verRes = await fetch(`${srv.baseUrl}/api/version`);
    assert.equal(verRes.status, 200);
    const verBody = await verRes.json();
    assert.equal(verBody.data.name, 'medieval-airbnb');

    const pubRes = await fetch(`${srv.baseUrl}/api/public`);
    assert.equal(pubRes.status, 200);
    const pubBody = await pubRes.json();
    assert.equal(pubBody.data.docsUrl, '/api/docs');

    // 4. /api/monitoring and /api/activities require authentication (401 anonymously)
    const monAnon = await fetch(`${srv.baseUrl}/api/monitoring`);
    assert.equal(monAnon.status, 401);
    const monAnonBody = await monAnon.json();
    assert.equal(monAnonBody.error.code, 'UNAUTHORIZED');

    const actAnon = await fetch(`${srv.baseUrl}/api/activities`);
    assert.equal(actAnon.status, 401);

    // 5. Public catalog contains zero PII (no email key) and pagination metadata
    const catRes = await fetch(`${srv.baseUrl}/api/public/properties?page=1&limit=5`);
    assert.equal(catRes.status, 200);
    const catBody = await catRes.json();
    assert.equal(catBody.data.length, 5);
    assert.equal(catBody.meta.pagination.page, 1);
    assert.equal(catBody.meta.pagination.limit, 5);
    assert.equal(catBody.meta.pagination.hasNextPage, true);
    assert.equal(JSON.stringify(catBody.data).includes('"email"'), false);
    assert.equal(catBody.data[0].hostDisplayName, 'Lord A.');

    // 6. Unknown route returns 404 NOT_FOUND
    const missingRes = await fetch(`${srv.baseUrl}/api/does-not-exist`);
    assert.equal(missingRes.status, 404);
    const missingBody = await missingRes.json();
    assert.equal(missingBody.error.code, 'NOT_FOUND');

    // 7. Swagger OpenAPI JSON lists routes
    const docsRes = await fetch(`${srv.baseUrl}/api/docs.json`);
    assert.equal(docsRes.status, 200);
    const spec = await docsRes.json();
    assert.ok(spec.paths['/health']);
    assert.ok(spec.paths['/auth/login']);
    assert.ok(spec.paths['/bookings']);
  } finally {
    await srv.close();
  }
});

test('Environment validation rejects missing or short JWT_SECRET', () => {
  assert.throws(
    () =>
      loadEnv({
        NODE_ENV: 'test',
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:2555/app_db',
        JWT_SECRET: 'too-short',
      }),
    /JWT_SECRET/,
  );
});
