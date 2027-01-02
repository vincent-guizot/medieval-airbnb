# System Architecture — Medieval AirBnB

Medieval AirBnB consists of a **Next.js (App Router)** frontend (`applications/manor/`) and an **Express 5 + Sequelize 6** backend (`applications/scribe/`), both written in **JavaScript (ESM)** and backed by **PostgreSQL 17**.

## 1. System Overview

```mermaid
flowchart LR
  U([User Browser]) --> UI["Next.js 16 App Router · applications/manor · :5555"]
  UI -- "JSON Envelope · /api · Bearer JWT" --> API["Express 5 ESM · applications/scribe · :3555"]
  API -- "Sequelize 6 ORM" --> DB[("PostgreSQL 17 · :1000")]
  API -. "/api" .-> SW[Swagger UI]
```

## 2. Backend Architecture (`applications/scribe/`)

```text
applications/scribe/
├─ .sequelizerc                # Points CLI to config/config.cjs, models/, migrations/, seeders/
├─ config/config.cjs           # DIRECT_URL || DATABASE_URL + automatic Neon SSL
├─ models/                     # index.cjs + 7 Sequelize models (*.cjs)
├─ migrations/                 # Reversible schema migrations (*.cjs with up & down)
├─ seeders/                    # Idempotent seeders (*.cjs)
├─ scripts/
│  ├─ check-source.js          # node --check syntax gate for npm run typecheck
│  └─ db-create.mjs            # Local DB creator; auto-skips on *.neon.tech / SKIP_DB_CREATE=true
├─ src/
│  ├─ server.js                # Process entrypoint (listen() only)
│  ├─ app.js                   # Express app factory (createApp)
│  ├─ common/
│  │  ├─ config/env.js         # Boot-time Zod env loader (.env, .env.<NODE_ENV>, .env.local)
│  │  ├─ contract/response.js  # sendSuccess, sendCreated, sendPaginated, sendDeleted, sendError, AppError
│  │  ├─ middlewares/          # request-id, error-handler, validate, auth (JWT + live RBAC)
│  │  ├─ pagination/           # paginationQuerySchema, toOffsetLimit, buildPagination, parseSort
│  │  ├─ scope/                # Shared query scope helpers
│  │  └─ swagger/openapi.js    # OpenAPI 3.0.3 document served at /openapi.json (UI: /api)
│  ├─ constants/index.js       # Error codes, roles, statuses, pagination defaults
│  ├─ database/
│  │  ├─ sequelize.js          # Sequelize loader & authenticate() health probe
│  │  ├─ repository.js         # Sequelize repository (with transactions) + test memory repository
│  │  └─ seed-data.js          # 16 Manor properties, room types, default app settings
│  ├─ helpers/index.js         # Pure helpers (maskName, maskEmail, slugify, toIsoUtc, calculateNights)
│  ├─ observability/           # createObservabilityRouter + booking/user activity sources
│  └─ modules/                 # auth, public-properties, properties, bookings, favorites, invitations, users, settings
└─ tests/                      # HTTP contract, auth/RBAC, and marketplace tests (node --test)
```

### Request Lifecycle
1. `requestId` runs **first**: propagates valid incoming `X-Request-Id` or generates `req_<id>`, sets `req.requestId` and `X-Request-Id` response header.
2. `cors` (`CORS_ORIGIN`) and `express.json()` parse incoming JSON payloads.
3. Observability router (`/health`, `/version`, `/public`, `/stats`, `/monitoring`, `/activities`), Swagger (`/api`), `/public/*` (`properties`, `bookings`, `invitations`, `favorites`, `settings`), `/auth`, and feature routers handle requests at root `/`.
4. Feature routes apply `auth` -> `requireRoles(...)` -> `validate(schema, 'body' | 'query' | 'params')` -> controller wrapped in `asyncHandler`.
5. Controllers read `req.valid`, call pure-function services, and reply strictly via `sendSuccess` / `sendCreated` / `sendPaginated` / `sendDeleted`.
6. Services return raw domain values and throw `AppError` (`404 NOT_FOUND` instead of `{ data: null }`).
7. `notFoundHandler` (`404 NOT_FOUND`) and `errorHandler` run **last**, mapping `AppError`, Zod errors, and Sequelize constraint/validation errors into the standard 6-key envelope without leaking internals on `500`.

### ESM + Sequelize CLI Interop
- `applications/scribe/package.json` sets `"type": "module"`, with `.js` extensions on relative imports in `src/`.
- Sequelize CLI files (`config/config.cjs`, `models/*.cjs`, `migrations/*.cjs`, `seeders/*.cjs`) use `.cjs` so `npx sequelize-cli` runs cleanly under ESM.

## 3. Frontend Architecture (`applications/manor/`)

```text
applications/manor/
├─ public/
│  ├─ assets/                  # Property, category, amenity, avatar, payment, and background WebP/SVG
│  └─ brand/                   # Manor logos & local fonts (UnifrakturMaguntia, Lora, Inter, JetBrains Mono)
├─ scripts/check-source.mjs    # Verifies syntax + enforces FR-019 boundaries
├─ src/
│  ├─ app/                     # App Router routing layer ONLY (no src/server/ directory)
│  │  ├─ layout.jsx, page.jsx, loading.jsx, error.jsx, not-found.jsx, globals.css
│  │  ├─ (public)/             # search, stays/[slug], login, register
│  │  └─ (dashboard)/          # checkout, bookings, profile, invitations, hosting/*, admin/*
│  ├─ components/
│  │  ├─ QueryState.jsx        # Shared Client Component for loading, empty, error & retry
│  │  ├─ ui/                   # Semantic-token primitives (Button, Badge, Panel, Input)
│  │  └─ layout/               # Providers (QueryClient + Auth + Theme), AppShell, ProtectedBoundary
│  ├─ features/                # auth, catalog, bookings, hosting, admin (components, hooks.js, schemas.js)
│  ├─ services/
│  │  ├─ api.js                # ONLY file importing axios (unwrapItem/List/Page, ApiError, bounded refresh retry)
│  │  └─ *.service.js          # auth, catalog, bookings, hosting, admin endpoint wrappers
│  ├─ hooks/                   # Shared hooks (useAuth, useTheme, useNotice)
│  ├─ constants/index.js       # Route paths, roles, categories, payment methods, error map
│  ├─ lib/                     # query-client.js, error-messages.js
│  ├─ helpers/index.js         # formatMoney, localDay, formatNiceDate, calculateNights
│  └─ styles/tokens.css        # 4-layer Manor semantic design tokens (light & dark themes)
└─ tests/                      # Vitest + React Testing Library suite
```

### Enforced Contract Boundaries
Checked automatically on every `npm run typecheck` via `applications/manor/scripts/check-source.mjs`:
- **No `src/server/` or `src/types/`**: All backend persistence and business rules stay in `applications/scribe/`.
- **Single Axios boundary**: Only `src/services/api.js` imports `axios`; feature hooks call `src/services/*.service.js`.
- **Semantic tokens only**: Zero raw `#hex` colors in JSX components; Tailwind CSS 4 utilities map to `src/styles/tokens.css` via `@theme inline` in `src/app/globals.css`.
- **Uniform async UI**: Loading, empty, error, and retry states render through `src/components/QueryState.jsx`.

## 4. Observability

| Endpoint | Access | Purpose |
|---|---|---|
| `GET /health` | Open | Returns HTTP `200` with `status: "UP" \| "DOWN"` and live Sequelize `authenticate()` status (`CONNECTED` / `DISCONNECTED`) |
| `GET /version` | Open | Application name, type, version, and commit metadata |
| `GET /public` | Open | Public server metadata (`name`, `environment`, `docsUrl`, `serverTime`) |
| `GET /public/*` | Open | Allow-listed read-only resources (`properties`, `bookings`, `invitations`, `favorites`, `settings`) with zero PII |
| `GET /stats` | Open | Aggregate counts & latest timestamps (zero PII) |
| `GET /monitoring` | Open | Node runtime, memory usage, and measured database ping latency |
| `GET /activities` | Open | Merged latest 30 activities across booking & user sources |
