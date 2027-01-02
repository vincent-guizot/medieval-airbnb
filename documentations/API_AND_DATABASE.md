# API & Database Reference — Medieval AirBnB

Base URL: `http://localhost:3555` · Swagger UI: `http://localhost:3555/api` · OpenAPI JSON: `http://localhost:3555/openapi.json`

## 1. Response Contract

Every Scribe API response returns the 6-key English envelope with `X-Request-Id` in headers:

```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "meta": null,
  "error": null,
  "requestId": "req_a1b2c3d4e5f6"
}
```

- **Paginated lists**: `data` is an array and `meta.pagination` contains `{ page, limit, total, totalPages, hasNextPage, hasPrevPage }`.
- **Delete endpoints**: Return HTTP `200` with `data: null` (never empty `204`).
- **Query conventions**: `?page=1&limit=20&sort=-createdAt&q=term` (`limit` capped at `1..100`, `q` max `100` chars).
- **Data conventions**: UUID primary keys, UTC ISO 8601 timestamps, `DATEONLY` (`YYYY-MM-DD`) stay dates, whole-rupiah integer money + `currency: "IDR"`, `camelCase` JSON mapped to `snake_case` PostgreSQL columns.

### Standard & Domain Error Codes

| HTTP Status | `error.code` | Meaning |
|---|---|---|
| `400` | `VALIDATION_ERROR`, `BAD_REQUEST` | Zod validation failure (`details: [{ path, message }]`) or malformed JSON |
| `401` | `UNAUTHORIZED` | Missing, invalid, expired, or wrong-purpose JWT |
| `403` | `FORBIDDEN`, `ACCOUNT_SUSPENDED` | Authenticated user lacks role/ownership/assignment or is suspended |
| `404` | `NOT_FOUND` | Unknown route or resource not found |
| `409` | `CONFLICT`, `ROOM_UNAVAILABLE`, `SELF_BOOKING_NOT_ALLOWED`, `INVITATION_EXISTS` | Unique violation, overlapping dates/blocked calendar, host self-booking, duplicate invite |
| `413` | `PAYLOAD_TOO_LARGE` | Request body exceeds limit |
| `422` | `UNPROCESSABLE` | Invalid booking state transition, capacity reduction conflict, or invalid promotion |
| `500` | `INTERNAL_ERROR` | Unhandled server error (no raw stack/DB internals exposed) |

## 2. Endpoint Reference

### Observability & Public Catalog (Open — No Auth Required)

| Method | Path | Access | Notes |
|---|---|---|---|
| `GET` | `/health` | Open | App + DB health (`UP`/`DOWN`, `CONNECTED`/`DISCONNECTED`; HTTP 200) |
| `GET` | `/version` | Open | Version metadata |
| `GET` | `/public` | Open | Environment & docs metadata |
| `GET` | `/stats` | Open | Aggregate counts and latest timestamps (zero PII) |
| `GET` | `/monitoring` | Open | Node, memory, DB latency |
| `GET` | `/activities` | Open | Latest 30 merged activities |
| `GET` | `/public/properties` | Open | Search/filter active stays (`q`, `type`, `place`, `amenity`, `guests`, `maxPrice`, `minRating`, `checkIn`, `checkOut`, `sort`); zero PII |
| `GET` | `/public/properties/:id` | Open | Single active stay by UUID or slug with rooms, amenities, reserved ranges, masked `hostDisplayName` |
| `GET` | `/public/bookings` (+ `/:id`) | Open | Paginated bookings allow-list (masked `guestDisplayName`, zero PII) |
| `GET` | `/public/invitations` (+ `/:id`) | Open | Paginated co-host invitations allow-list (masked names, zero PII) |
| `GET` | `/public/favorites` (+ `/:id`) | Open | Paginated favorites allow-list (zero PII) |
| `GET` | `/public/settings` | Open | Public platform settings |

### Authentication (`/api/auth`)

| Method | Path | Access | Notes |
|---|---|---|---|
| `POST` | `/api/auth/register` | Open | Creates `MEMBER` (`bcryptjs` hash); returns `{ accessToken, refreshToken, expiresIn, user }` |
| `POST` | `/api/auth/login` | Open | Verifies `bcryptjs` hash & suspension; issues access (15m) + refresh (7d) tokens |
| `POST` | `/api/auth/refresh` | Open | Rotates hashed refresh token in `refresh_tokens`; rejects revoked/reused tokens |
| `POST` | `/api/auth/logout` | Open / Signed-in | Revokes refresh token |
| `GET` | `/api/auth/me` | Signed-in | Current user profile without `passwordHash` |

> Access JWT payload contains strictly `{ sub, role, iat, exp }` (signed with `JWT_SECRET`). Refresh tokens use a distinct secret (`JWT_REFRESH_SECRET`) and cannot be accepted as Bearer access tokens.

### Marketplace, Hosting & Admin Modules

| Method | Path | Access | Notes |
|---|---|---|---|
| `GET` | `/api/properties` | Signed-in | Scoped list (`ADMIN`: all, `HOST`: owned, `CO_HOST`: accepted assignments) |
| `GET` | `/api/properties/:id` | Owner / Active Co-host / Admin | Managed property details + booking stats |
| `PATCH` | `/api/properties/:id` | Owner (`HOST`) / `ADMIN` | Edit info, room specs, capacity, price, or listing status (`CO_HOST` gets `403`) |
| `PUT` | `/api/properties/:id/availability` | Owner / Active Co-host / Admin | Block/unblock `[from, to]` dates; rejects overlap with active bookings (`409`) |
| `GET` | `/api/bookings` | Signed-in | `scope=personal`, `scope=hosting`, or `scope=admin` (`ADMIN` only) |
| `GET` | `/api/bookings/:id` | Guest owner / Host / Co-host / Admin | Fetch by UUID or `referenceCode` (e.g., `MB-XXXXXX`) |
| `POST` | `/api/bookings` | Signed-in | Atomic PostgreSQL transaction (`FOR UPDATE`) preventing double booking; blocks host self-booking (`409`) |
| `PATCH` | `/api/bookings/:id` | Role-scoped | `action`: `cancel`, `change-dates`, `check-in`, `check-out` |
| `GET / POST / DELETE` | `/api/favorites`, `/api/favorites/:propertyId` | Signed-in | Manage saved stays (`DELETE` returns HTTP `200`, `data: null`) |
| `GET / POST / PATCH / DELETE` | `/api/invitations`, `/api/invitations/:id` | Signed-in | `scope=received` or `scope=property`; Host invites/revokes (`DELETE` -> `200`, immediate role revert); Member accepts (`-> CO_HOST`) or declines |
| `PATCH` | `/api/users/me` | Signed-in | Update own `name`, `location`, `bio`, `preference` |
| `GET / PATCH` | `/api/users`, `/api/users/:id` | `ADMIN` | List users; `action`: `verify`, `suspend` (revokes refresh tokens), `promote` (`MEMBER` -> `HOST`) |
| `GET / PATCH` | `/api/settings` | `ADMIN` | Read platform settings + dashboard KPIs; update or reset platform settings |

## 3. PostgreSQL 17 Schema (7 Tables)

```mermaid
erDiagram
  USERS ||--o{ REFRESH_TOKENS : owns
  USERS ||--o{ PROPERTIES : hosts
  USERS ||--o{ BOOKINGS : reserves
  USERS ||--o{ FAVORITES : saves
  USERS ||--o{ INVITATIONS : sends_or_receives
  PROPERTIES ||--o{ BOOKINGS : booked_in
  PROPERTIES ||--o{ INVITATIONS : assigns
  PROPERTIES ||--o{ FAVORITES : saved_as

  USERS {
    uuid id PK
    string email UK
    string name
    string username
    string role
    string password_hash
    boolean verified
    boolean suspended
    string location
    text bio
    string preference
    datetime created_at
    datetime updated_at
  }

  REFRESH_TOKENS {
    uuid id PK
    uuid user_id FK
    string token_hash UK
    datetime expires_at
    datetime revoked_at
    datetime created_at
    datetime updated_at
  }

  PROPERTIES {
    uuid id PK
    string slug UK
    uuid owner_id FK
    string name
    string place
    string type
    text description
    integer price
    string currency
    integer capacity
    float rating
    string image
    string room_name
    string bed
    jsonb amenities
    jsonb rooms
    jsonb blocked_dates
    string status
    datetime created_at
    datetime updated_at
  }

  BOOKINGS {
    uuid id PK
    string reference_code UK
    uuid property_id FK
    uuid user_id FK
    string guest_name
    string guest_email
    text special_request
    date check_in
    date check_out
    integer guests
    integer room_index
    string room_label
    integer nightly_rate
    integer total
    string currency
    string payment_method
    string status
    datetime created_at
    datetime updated_at
  }

  INVITATIONS {
    uuid id PK
    uuid property_id FK
    uuid host_id FK
    uuid member_id FK
    string status
    datetime created_at
    datetime updated_at
  }

  FAVORITES {
    uuid id PK
    uuid user_id FK
    uuid property_id FK
    datetime created_at
    datetime updated_at
  }

  APP_SETTINGS {
    uuid id PK
    string key UK
    jsonb value
    datetime created_at
    datetime updated_at
  }
```

## 4. Database Scripts & Seeding

Run inside `applications/scribe/` (or via `applications/package.json`):

| Command | Behavior |
|---|---|
| `npm run db:create` | Creates local DB via `scripts/db-create.mjs`; auto-skips on `*.neon.tech` or `SKIP_DB_CREATE=true` |
| `npm run db:migrate` | Applies `migrations/20261228000100-create-core-schema.cjs` using `DIRECT_URL \|\| DATABASE_URL` |
| `npm run db:migrate:undo` | Reverts the last migration cleanly |
| `npm run db:seed` | Runs idempotent `seeders/20261228000100-initial-seed.cjs` (reads `ADMIN_EMAIL` / `ADMIN_PASSWORD` from env; never hard-codes admin credentials) |
| `npm run db:setup` | Runs `db:create` → `db:migrate` → `db:seed` |
| `npm run db:reset` | Runs `migrate:undo:all` → `db:migrate` → `db:seed` (Neon-safe; avoids `db:drop`) |
