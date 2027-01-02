# Medieval AirBnB — Manor & Scribe

Full-stack medieval fantasy RPG accommodation marketplace built with **Next.js App Router** (`applications/manor/`) and **Express 5 + Sequelize 6 + PostgreSQL 17** (`applications/scribe/`).

## Repository Layout

```text
medieval-airbnb/
├─ applications/
│  ├─ manor/                 # Next.js 16 (App Router) + Tailwind CSS 4 + Axios + TanStack Query (:5555)
│  ├─ scribe/                # Express 5 (ESM) + Sequelize 6 (.cjs) + PostgreSQL 17 + Swagger (:3555)
│  ├─ docker-compose.yml     # PostgreSQL 17 (postgres:17-alpine on :1000) & API compose profiles
│  ├─ .env.docker            # Local compose ports and database settings
│  └─ package.json           # Delegating workspace scripts
├─ documentations/
│  ├─ ARCHITECTURE.md        # System architecture, folder boundaries, and observability
│  ├─ API_AND_DATABASE.md    # 7-table PostgreSQL schema, API contract, envelope, and Swagger
│  ├─ PRODUCT_AND_RBAC.md    # 4-role RBAC matrix, business flows, 20 screens, and verification
│  ├─ brands/                # Manor visual identity, logos, local fonts, DESIGN_SYSTEM.md
│  ├─ designs/               # Source artwork library (57 WebP + 19 SVG)
│  ├─ mockups/               # 20 UI mockups across User, Host/Co-host, and Admin
│  └─ prompts/               # Product specification baseline (MANOR-PROMPT.md)
└─ README.md
```

## Tech Stack & Local Ports

| Service | Path | Stack | Local Port | URL |
|---|---|---|---|---|
| **UI (Manor)** | `applications/manor/` | JavaScript (ESM), Next.js 16 App Router, Tailwind CSS 4, Axios, TanStack Query 5, Zod 4, Vitest | `5555` | `http://localhost:5555` |
| **API (Scribe)** | `applications/scribe/` | JavaScript (ESM), Express 5, Sequelize 6, PostgreSQL 17, Zod 4, JWT, bcryptjs, Swagger | `3555` | `http://localhost:3555` (Swagger UI: `/api`) |
| **Database** | `applications/docker-compose.yml` | PostgreSQL 17 (`postgres:17-alpine` locally / Neon PG 17 in cloud) | `1000` | `postgresql://localhost:1000/manor_db` |

## Documentation Index

- **[System Architecture](./documentations/ARCHITECTURE.md)** — Full-stack request lifecycle, frontend/backend boundaries, semantic tokens, and observability wiring.
- **[API & Database Reference](./documentations/API_AND_DATABASE.md)** — PostgreSQL ERD, Sequelize migrations/seeders, 6-key response envelope, error codes, and full endpoint reference.
- **[Product Spec & RBAC](./documentations/PRODUCT_AND_RBAC.md)** — 4-role RBAC (`ADMIN`, `HOST`, `CO_HOST`, `MEMBER`) + `Guest`, booking/co-host workflows, 20-page map, and verification checklist.
- **[Manor Design System](./documentations/brands/DESIGN_SYSTEM.md)** — Brand logos, typography, light/dark semantic tokens, and visual guidelines.

## Quick Start

### 1. Start PostgreSQL 17 (`:1000`)
```bash
cd applications
docker compose --env-file .env.docker --profile db up -d
```

If PostgreSQL already listens on localhost:1000, use the existing service and skip Docker. Set DATABASE_URL to the local manor_db connection. For Neon, set DATABASE_URL to the pooled URL and DIRECT_URL to the direct URL.

### 2. Configure & Start Scribe API (`:3555`)
```bash
cd applications/scribe
cp .env.example .env
# Set JWT_SECRET (>= 32 chars) and DATABASE_URL in .env
npm install
npm run db:setup
npm run dev
```

### 3. Configure & Start Manor UI (`:5555`)
```bash
cd applications/manor
cp .env.example .env.local
npm install
npm run dev
```

## Verification Scripts

Run across both applications from `applications/`:
```bash
cd applications
npm run typecheck   # node --check on scribe + syntax & contract boundary check on manor
npm run lint        # ESLint flat config across scribe and manor
npm test            # node --test (scribe) + Vitest (manor)
npm run build       # Production build verification (Next.js Turbopack)
```
