import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/common/config/env.js';
import { createMemoryRepository } from '../src/database/repository.js';

const TEST_ENV = loadEnv({
  NODE_ENV: 'test',
  PORT: '3555',
  CORS_ORIGIN: 'http://localhost:5555',
  APP_NAME: 'medieval-airbnb',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:2555/app_db_test',
  JWT_SECRET: 'test-jwt-secret-with-at-least-32-characters-1234',
  BCRYPT_ROUNDS: '4',
});

function futureDay(offsetDays) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

async function startServer(repo) {
  const app = createApp({ env: TEST_ENV, repo });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('Bookings, double-booking prevention, favorites DELETE 200 envelope, and co-host revocation', async () => {
  const repo = createMemoryRepository({ healthy: true });
  const passHash = await bcrypt.hash('Password123!', 4);

  const admin = await repo.createUser({
    name: 'Admin',
    email: 'admin@manor.test',
    role: 'ADMIN',
    passwordHash: passHash,
    verified: true,
  });
  const hostUser = await repo.findUserByEmail('host@manor.example');
  await repo.updateUser(hostUser.id, { passwordHash: passHash });

  const traveler = await repo.createUser({
    name: 'Traveler One',
    email: 'traveler1@manor.test',
    role: 'MEMBER',
    passwordHash: passHash,
    verified: true,
  });
  const staff = await repo.createUser({
    name: 'Staff Member',
    email: 'staff@manor.test',
    role: 'MEMBER',
    passwordHash: passHash,
    verified: true,
  });

  const srv = await startServer(repo);
  const login = async (email) => {
    const res = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'Password123!' }),
    });
    return (await res.json()).data.accessToken;
  };

  try {
    const travelerToken = await login(traveler.email);
    const hostToken = await login(hostUser.email);
    const staffToken = await login(staff.email);
    const _adminToken = await login(admin.email);

    // 1. Save & delete favorite returns HTTP 200 with data: null (FR-001)
    const favAdd = await fetch(`${srv.baseUrl}/api/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${travelerToken}`,
      },
      body: JSON.stringify({ propertyId: 'silverlake-villa' }),
    });
    assert.equal(favAdd.status, 201);

    const favDel = await fetch(`${srv.baseUrl}/api/favorites/silverlake-villa`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${travelerToken}` },
    });
    assert.equal(favDel.status, 200);
    const favDelBody = await favDel.json();
    assert.equal(favDelBody.success, true);
    assert.equal(favDelBody.data, null);

    // 2. Host cannot self-book own property
    const selfBook = await fetch(`${srv.baseUrl}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hostToken}`,
      },
      body: JSON.stringify({
        propertyId: 'silverlake-villa',
        checkIn: futureDay(5),
        checkOut: futureDay(7),
        guests: 2,
        roomIndex: 0,
        guestName: 'Lord Aethan',
        guestEmail: hostUser.email,
      }),
    });
    assert.equal(selfBook.status, 409);

    // 3. Traveler books 2 nights -> total = 2 * 1,750,000 = 3,500,000 IDR; overlapping booking gets 409
    const book1 = await fetch(`${srv.baseUrl}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${travelerToken}`,
      },
      body: JSON.stringify({
        propertyId: 'silverlake-villa',
        checkIn: futureDay(10),
        checkOut: futureDay(12),
        guests: 4,
        roomIndex: 0,
        guestName: 'Traveler One',
        guestEmail: traveler.email,
        paymentMethod: 'QRIS',
      }),
    });
    assert.equal(book1.status, 201);
    const book1Body = await book1.json();
    assert.equal(book1Body.data.total, 3500000);
    assert.equal(book1Body.data.currency, 'IDR');

    const doubleBook = await fetch(`${srv.baseUrl}/api/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({
        propertyId: 'silverlake-villa',
        checkIn: futureDay(11),
        checkOut: futureDay(13),
        guests: 2,
        roomIndex: 0,
        guestName: 'Staff Member',
        guestEmail: staff.email,
      }),
    });
    assert.equal(doubleBook.status, 409);
    assert.equal((await doubleBook.json()).error.code, 'ROOM_UNAVAILABLE');

    // 4. Co-host invitation, acceptance, permission boundary, and immediate revocation
    const inviteRes = await fetch(`${srv.baseUrl}/api/invitations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hostToken}`,
      },
      body: JSON.stringify({ propertyId: 'silverlake-villa', email: staff.email }),
    });
    assert.equal(inviteRes.status, 201);
    const inviteId = (await inviteRes.json()).data.id;

    // Before accepting, staff cannot set availability (403)
    const beforeAccept = await fetch(`${srv.baseUrl}/api/properties/silverlake-villa/availability`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({ from: futureDay(20), to: futureDay(21), block: true }),
    });
    assert.equal(beforeAccept.status, 403);

    // Accept invitation -> can set availability, still CANNOT edit pricing (403)
    const acceptRes = await fetch(`${srv.baseUrl}/api/invitations/${inviteId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({ status: 'Accepted' }),
    });
    assert.equal(acceptRes.status, 200);

    const setAvail = await fetch(`${srv.baseUrl}/api/properties/silverlake-villa/availability`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({ from: futureDay(20), to: futureDay(21), block: true }),
    });
    assert.equal(setAvail.status, 200);

    const editPrice = await fetch(`${srv.baseUrl}/api/properties/silverlake-villa`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({ price: 999000 }),
    });
    assert.equal(editPrice.status, 403);

    // Host revokes access -> immediate 403 on next request even with active token
    const revokeRes = await fetch(`${srv.baseUrl}/api/invitations/${inviteId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${hostToken}` },
    });
    assert.equal(revokeRes.status, 200);

    const afterRevoke = await fetch(`${srv.baseUrl}/api/properties/silverlake-villa/availability`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`,
      },
      body: JSON.stringify({ from: futureDay(22), to: futureDay(23), block: true }),
    });
    assert.equal(afterRevoke.status, 403);
  } finally {
    await srv.close();
  }
});
