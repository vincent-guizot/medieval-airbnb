# Changelog

## 1.0.0 — 2026-12-28

- Created `applications/scribe/` (Express 5 ESM + Sequelize 6 `.cjs` CLI + PostgreSQL 17 + Zod + `bcryptjs` + JWT + Swagger `/api/docs` + Observability `/api/health`, `/api/version`, `/api/public`, `/api/monitoring`, `/api/activities`).
- Implemented migrations (`up` & `down`) and idempotent seeders for `users`, `refresh_tokens`, `properties`, `bookings`, `invitations`, `favorites`, and `app_settings`.
- Migrated `applications/manor/` from local `localStorage`/vanilla HTML demo to Next.js App Router (JavaScript ESM) + Tailwind CSS 4 + Axios (`src/services/api.js`) + TanStack Query 5 + Zod + semantic tokens (`src/styles/tokens.css`) + Vitest test suite across all 20 screens.
- Added `docker-compose.yml` (`postgres:17-alpine` on port `2555`) and delegating scripts in `applications/package.json`.
