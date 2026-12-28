# Medieval AirBnB — Applications (`scribe` & `manor`)

Full-stack implementation of **Medieval AirBnB** inside `medieval-airbnb/applications/`, built strictly against the Lighthouse `contract-kit` specification:

| Service | Folder | Stack | Local Port | URL |
|---|---|---|---|---|
| **API** | `applications/scribe/` | JavaScript (ESM), Express 5, Sequelize 6, PostgreSQL 17, Zod 4, JWT, bcryptjs, Swagger | `3555` | `http://localhost:3555/api` (`/api/docs`) |
| **UI** | `applications/manor/` | JavaScript (ESM), Next.js 16 (App Router), Tailwind CSS 4, Axios, TanStack Query 5, Zod 4, Vitest | `5555` | `http://localhost:5555` |
| **DB** | `applications/docker-compose.yml` | PostgreSQL 17 (`postgres:17-alpine` locally / Neon PG 17 in cloud) | `2555` | `postgresql://localhost:2555/app_db` |

## Quick Start

1. **Database (`postgres:17-alpine` on host port `2555`)**
   ```bash
   cd medieval-airbnb/applications
   docker compose --env-file .env.docker --profile db up -d
   ```

2. **Backend (`scribe`)**
   ```bash
   cd medieval-airbnb/applications/scribe
   cp .env.example .env
   # Set JWT_SECRET (>= 32 chars) and ADMIN_EMAIL / ADMIN_PASSWORD in .env
   npm run db:setup
   npm run dev
   ```

3. **Frontend (`manor`)**
   ```bash
   cd medieval-airbnb/applications/manor
   cp .env.example .env.local
   npm run dev
   ```

## Verification Commands

From `medieval-airbnb/applications/`:
```bash
npm run typecheck
npm run lint
npm test
npm run build
```
