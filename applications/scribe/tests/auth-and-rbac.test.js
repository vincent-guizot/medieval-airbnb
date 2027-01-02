import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/common/config/env.js';
import { createMemoryRepository } from '../src/database/repository.js';

const TEST_ENV = loadEnv({
  NODE_ENV: 'test',
  PORT: '3555',
  CORS_ORIGIN: 'http://localhost:5555',
  APP_NAME: 'medieval-airbnb',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:1000/app_db_test',
  JWT_SECRET: 'test-jwt-secret-with-at-least-32-characters-1234',
  BCRYPT_ROUNDS: '4',
});

async function startServer(repo) {
  const app = createApp({ env: TEST_ENV, repo });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('Auth contract: register, login, JWT payload, refresh rotation, me, and ADMIN vs MEMBER access', async () => {
  const repo = createMemoryRepository({ healthy: true });
  await repo.createUser({
    name: 'Royal Admin',
    email: 'admin@manor.test',
    role: 'ADMIN',
    passwordHash: await bcrypt.hash('AdminSecret123!', 4),
    verified: true,
  });

  const srv = await startServer(repo);
  try {
    // Validation error on bad email
    const invalidReg = await fetch(`${srv.baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Budi', email: 'not-an-email', password: 'short' }),
    });
    assert.equal(invalidReg.status, 400);
    const invalidBody = await invalidReg.json();
    assert.equal(invalidBody.error.code, 'VALIDATION_ERROR');

    // Register MEMBER
    const regRes = await fetch(`${srv.baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Member Traveler',
        email: 'member@manor.test',
        password: 'Password123!',
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(regBody.data.user.role, 'MEMBER');
    assert.equal('passwordHash' in regBody.data.user, false);

    // Inspect decoded JWT payload: strictly { sub, role, iat, exp } (no email or name)
    const decoded = jwt.decode(regBody.data.accessToken);
    assert.deepEqual(Object.keys(decoded).sort(), ['exp', 'iat', 'role', 'sub']);

    // Refresh token CANNOT be used as access token
    const wrongPurpose = await fetch(`${srv.baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${regBody.data.refreshToken}` },
    });
    assert.equal(wrongPurpose.status, 401);

    // Wrong password returns 401 UNAUTHORIZED
    const badLogin = await fetch(`${srv.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'member@manor.test', password: 'WrongPassword!' }),
    });
    assert.equal(badLogin.status, 401);

    // GET /auth/me returns user profile without secrets
    const meRes = await fetch(`${srv.baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${regBody.data.accessToken}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.data.email, 'member@manor.test');
    assert.equal(meBody.data.role, 'MEMBER');

    // Refresh rotates token; reusing old refresh token returns 401
    const refRes = await fetch(`${srv.baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: regBody.data.refreshToken }),
    });
    assert.equal(refRes.status, 200);
    const refBody = await refRes.json();
    assert.ok(refBody.data.accessToken);

    const reuseRes = await fetch(`${srv.baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: regBody.data.refreshToken }),
    });
    assert.equal(reuseRes.status, 401);

    // MEMBER and ADMIN both get 200 on open /monitoring and /activities
    const memberMon = await fetch(`${srv.baseUrl}/monitoring`, {
      headers: { Authorization: `Bearer ${refBody.data.accessToken}` },
    });
    assert.equal(memberMon.status, 200);

    const memberAct = await fetch(`${srv.baseUrl}/activities`, {
      headers: { Authorization: `Bearer ${refBody.data.accessToken}` },
    });
    assert.equal(memberAct.status, 200);

    // ADMIN login gets 200 on /monitoring and /activities
    const adminLogin = await fetch(`${srv.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@manor.test', password: 'AdminSecret123!' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = (await adminLogin.json()).data.accessToken;

    const adminMon = await fetch(`${srv.baseUrl}/monitoring`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminMon.status, 200);
    const monData = (await adminMon.json()).data;
    assert.equal(monData.database.status, 'CONNECTED');

    const adminAct = await fetch(`${srv.baseUrl}/activities`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminAct.status, 200);
    const actData = (await adminAct.json()).data;
    assert.ok(Array.isArray(actData));
    assert.ok(actData.length >= 2);
  } finally {
    await srv.close();
  }
});
