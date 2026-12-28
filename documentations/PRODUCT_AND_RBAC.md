# Product Specification & RBAC — Medieval AirBnB (Manor)

This document summarizes the product rules, 4-role RBAC model, business workflows, 20-page UI map, and verification baseline derived from [MANOR-PROMPT.md](./prompts/MANOR-PROMPT.md), [DESIGN_SYSTEM.md](./brands/DESIGN_SYSTEM.md), and [mockups/](./mockups/).

## 1. Access Control (RBAC Matrix)

Each account holds **one role** (`ADMIN`, `HOST`, `CO_HOST`, or `MEMBER`). Unauthenticated visitors are **Guests**. Every protected request re-checks live database state (`suspended`, property ownership, and active `Accepted` co-host invitation) on the server.

| Capability | Guest | `MEMBER` | `HOST` | `CO_HOST` | `ADMIN` |
|---|---|---|---|---|---|
| Browse, search, view property details & prices | Yes | Yes | Yes | Yes | Yes |
| Save favorites & book stays (other hosts' properties) | Redirects to Login | Yes | Yes *(blocks own property)* | Yes *(can book other stays)* | Yes |
| Manage personal bookings (change dates, cancel upcoming) | — | Own | Own | Own | All *(cancel)* |
| Accept / decline Co-host invitations | — | Own | — | Own | — |
| Manage availability calendar & guest check-in / check-out | — | — | Owned properties | Assigned properties (`Accepted`) | All |
| Edit property info, rooms, capacity & nightly rates | — | — | Owned properties | **Denied (`403`)** | All |
| Invite & revoke Co-hosts | — | — | Owned properties | **Denied (`403`)** | All |
| Verify/suspend users & promote `MEMBER` → `HOST` | — | — | — | — | **Admin only** |
| Moderate listings (`Active` / `Inactive`), reports & settings | — | — | — | — | **Admin only** |
| Access `/api/monitoring` & `/api/activities` | `401` | `403` | `403` | `403` | `200` |

### Key Security Invariants
- **Immediate Co-host revocation**: When a `HOST` revokes an invitation (`DELETE /api/invitations/:id`), the next API request from that user immediately fails with `403 FORBIDDEN` even if their access JWT has not expired; if no accepted invitations remain, their role automatically reverts to `MEMBER`.
- **Single-account multi-context travel**: A `HOST` or `CO_HOST` uses the same account to book stays owned by other hosts (e.g., Hotel A staff booking Villa B), while booking one's own property is rejected with `409 SELF_BOOKING_NOT_ALLOWED`.
- **Admin-only promotion**: Registration always creates `MEMBER`; only `ADMIN` can promote an active `MEMBER` to `HOST` (automatically revoking any pending co-host invitations).

## 2. Core Business Flows

1. **Discovery → Booking → Simulated Payment**:
   `Home / Search` → `Stay Detail` (pick dates, room, guest count) → `Login / Register` *(if Guest; checkout URL preserved via `?next=`)* → `Checkout` (choose simulated payment: Card, Bank transfer, Digital wallet, QRIS) → `POST /api/bookings` *(atomic transaction locks property, checks blocked dates & overlapping reservations, snapshots nightly rate in integer IDR)* → `Booking Detail` (`Upcoming`).
2. **Double-Booking Prevention**:
   Two concurrent requests targeting overlapping nights `[checkIn, checkOut)` on the same room serialize inside a PostgreSQL transaction (`FOR UPDATE`); the second receives `409 ROOM_UNAVAILABLE`.
3. **Stay Lifecycle**:
   - Guest may change dates or cancel while `Upcoming`.
   - Host or active Co-host transitions `Upcoming` → `Staying now` (`check-in` on/after arrival) → `Completed` (`check-out`).
4. **Co-host Delegation**:
   - Host invites a registered Member by email (`Pending`).
   - Member accepts in `/invitations` → role becomes `CO_HOST` and Hosting Area unlocks for assigned properties.
   - Host revokes anytime → immediate lockout on next request.

## 3. Twenty-Page UI Map (`applications/manor/src/app/`)

| Area | Route | Mockup Reference |
|---|---|---|
| **Public & Auth (5)** | `/`, `/search`, `/stays/[slug]`, `/login`, `/register` | `mockups/user/01`–`05` |
| **Traveler (5)** | `/checkout`, `/bookings`, `/bookings/[ref]`, `/profile`, `/invitations` | `mockups/user/06`–`10` |
| **Host & Co-host (3)** | `/hosting`, `/hosting/properties/[slug]`, `/hosting/reservations` | `mockups/host-cohost/01`–`03` |
| **Admin (7)** | `/admin`, `/admin/properties`, `/admin/bookings`, `/admin/users`, `/admin/roles`, `/admin/reports`, `/admin/settings` | `mockups/admin/01`–`07` |

## 4. Visual Identity & Design Assets

- **Design System**: [brands/DESIGN_SYSTEM.md](./brands/DESIGN_SYSTEM.md) — Forest Green `#173f35` (`--color-primary`), Parchment Cream `#f7f2e8` (`--color-background`), Antique Gold `#c69a52` (`--color-accent`), plus `[data-theme="dark"]` tokens in `applications/manor/src/styles/tokens.css`.
- **Typography**: `UnifrakturMaguntia` (wordmark), `Lora` (display headings), `Inter` (body & forms), `JetBrains Mono` (booking references & monitoring metrics).
- **Asset Library**: Source artwork is stored in [designs/](./designs/) (see [designs/README.md](./designs/README.md)), and runtime copies are served from `applications/manor/public/`.

## 5. Verification Checklist & Scope Notes

- **Automated Backend Suite (`applications/scribe/tests/`)**: Envelope & `X-Request-Id`, `/api/health` UP/DOWN, zero-PII public catalog, Swagger spec, Zod env validation, JWT `{ sub, role, iat, exp }` payload, refresh token rotation & reuse rejection, `401`/`403`/`200` on `/api/monitoring` & `/api/activities`, favorites `DELETE` HTTP `200`, host self-booking rejection, overlapping double-booking rejection, and immediate Co-host revocation.
- **Automated Frontend Suite (`applications/manor/tests/`)**: `unwrapItem` / `unwrapList` / `unwrapPage`, `ApiError`, bounded single-retry refresh flow, `QueryState` loading/empty/error/retry rendering, semantic status badges, plus static boundary check (`scripts/check-source.mjs`).
- **Out of Scope / Open Bootcamp Decisions**: Real payment gateway integration (simulated only), self-service listing creation/approval workflow, refund percentage tiers, platform commission rate, and host payout settlement.
