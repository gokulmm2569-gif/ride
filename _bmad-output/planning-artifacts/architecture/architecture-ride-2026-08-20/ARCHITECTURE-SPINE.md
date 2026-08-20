---
name: RideNow
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: layered modular monolith with hexagonal boundaries
scope: customer, driver, admin, booking, fare, identity, persistence, and deployment boundaries for RideNow v1
status: final
created: 2026-08-20
updated: 2026-08-20
binds:
  - FR-1 through FR-14
  - UJ-1 through UJ-4
  - SM-1 through SM-6
sources:
  - _bmad-output/planning-artifacts/prds/prd-ride-2026-08-20/prd.md
  - _bmad-output/planning-artifacts/ux-designs/ux-ride-2026-08-20/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-ride-2026-08-20/EXPERIENCE.md
  - _bmad/scripts/ride.md
companions:
  - _bmad-output/planning-artifacts/ux-designs/ux-ride-2026-08-20/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-ride-2026-08-20/EXPERIENCE.md
---

# Architecture Spine - RideNow

## Architecture Summary

RideNow is a responsive React/Vite client backed by a FastAPI modular monolith and MySQL. The backend is organized as a layered hexagonal system: HTTP routers translate transport concerns, application services own use cases and transactions, repositories own persistence access, and domain policies own fare and Ride lifecycle rules. The database is the source of truth for identity, Rides, assignments, and audit events.

The first deployment is a single frontend origin, one FastAPI process group, one MySQL instance, and one external routing provider. The boundaries are explicit so the system can scale by adding stateless API replicas and a managed database without introducing microservices prematurely.

## Design Paradigm

**Layered modular monolith with hexagonal boundaries.**

```mermaid
flowchart LR
  UI[React feature UI] --> API[Axios API client]
  API --> HTTP[FastAPI routers]
  HTTP --> APP[Application services]
  APP --> DOMAIN[Domain policies]
  APP --> REPO[Repository ports]
  REPO --> SQL[SQLAlchemy adapters]
  SQL --> DB[(MySQL)]
  APP --> ROUTE[Routing provider adapter]
  APP --> AUDIT[Audit event repository]
```

Dependency direction is inward: presentation depends on application contracts; application depends on domain policies and repository interfaces; infrastructure implements those interfaces. Domain code never imports FastAPI, SQLAlchemy, Axios, or React.

## Invariants & Rules

### AD-1 - The API is the only mutation boundary

- **Binds:** FR-1 through FR-14; all frontend features
- **Prevents:** UI-specific business rules, direct database writes, and role checks that differ between screens
- **Rule:** All mutations pass through versioned FastAPI endpoints, application services, domain policy checks, and one transaction boundary. React never calls MySQL and routers never contain business logic.

### AD-2 - Ride owns lifecycle transitions

- **Binds:** FR-5, FR-6, FR-8 through FR-10, FR-12, FR-14
- **Prevents:** Customer, Driver, and Admin paths implementing incompatible status changes
- **Rule:** `RideTransitionService` is the sole owner of status mutation. Every transition validates current status, actor role, actor ownership/eligibility, and a concurrency version inside one database transaction.

### AD-3 - Persisted v1 lifecycle is canonical

- **Binds:** UJ-1 through UJ-4; FR-8 through FR-10; UX status timeline
- **Prevents:** divergence between `ACCEPTED` and `DRIVER_ASSIGNED` semantics
- **Rule:** v1 persists `PENDING`, `DRIVER_ASSIGNED`, `STARTED`, `COMPLETED`, and `CANCELLED`. Driver `accept` and Admin `assign` both transition `PENDING -> DRIVER_ASSIGNED`; `ACCEPTED` is an action/result label only and is not a separate persisted state. Add a separate accepted state only with a product decision and migration plan.

### AD-4 - Assignment eligibility is server-owned

- **Binds:** FR-7, FR-8, FR-12
- **Prevents:** blocked, unverified, unavailable, or incompatible Drivers receiving Rides through crafted requests
- **Rule:** The service verifies Driver active status, verification, availability, vehicle compatibility, and current Ride assignment inside the same transaction as assignment. Frontend filtering is presentation only.

### AD-5 - Customer ownership is a query invariant

- **Binds:** FR-2, FR-6; SM-5
- **Prevents:** IDOR access to other Customers' Rides or profiles
- **Rule:** Customer repositories require `customer_id = current_user.id` for customer-scoped reads and mutations. Never fetch by Ride ID alone in a Customer service.

### AD-6 - Role authorization is deny-by-default

- **Binds:** all protected routes; FR-2, FR-7, FR-11, FR-12
- **Prevents:** relying on hidden frontend routes or incomplete per-handler checks
- **Rule:** Every protected router declares a role dependency and every service repeats ownership/assignment checks. Unknown or missing roles receive 403; a user cannot elevate role through profile input.

### AD-7 - Fare estimates are immutable snapshots

- **Binds:** FR-4, FR-5, FR-13; SM-4
- **Prevents:** historical Rides changing when pricing configuration changes
- **Rule:** Fare calculation reads active vehicle pricing, then stores distance, duration, currency, pricing version, base fare, per-km rate, and estimated fare on the Ride. Recalculation never mutates a confirmed historical estimate.

### AD-8 - Financial values use fixed-point decimals

- **Binds:** fare, revenue, and dashboard statistics
- **Prevents:** floating-point rounding drift
- **Rule:** Persist monetary values as `DECIMAL(12,2)` with an explicit currency code. Fare service rounds once at the documented boundary; no binary float crosses an API or persistence boundary.

### AD-9 - External routing is behind an adapter

- **Binds:** FR-4; route estimate UX states
- **Prevents:** provider SDKs leaking into domain or route handlers
- **Rule:** `RoutingPort` accepts normalized locations and returns distance/duration or a typed provider failure. A provider outage produces a recoverable API error and never a fabricated fare. Provider credentials are environment configuration.

### AD-10 - State-changing requests are retry-safe

- **Binds:** booking, assignment, cancellation, start, and completion
- **Prevents:** duplicate Rides or repeated transitions from browser retries
- **Rule:** Mutating endpoints accept an idempotency key where a retry can create or repeat a command. Store the key, actor, method/path, request hash, outcome status, response body, and expiry in `idempotency_records`, uniquely scoped by actor + method + path + key. A same-scope replay with the same hash returns the stored response; a different hash returns `409 IDEMPOTENCY_KEY_REUSED`; the record and domain mutation commit in one transaction.

### AD-11 - Audit events are append-only

- **Binds:** admin intervention, Ride transitions, approval/blocking, security events
- **Prevents:** operational actions becoming untraceable or being rewritten with the entity
- **Rule:** `audit_events` records actor, action, entity type/id, before/after state summary, reason, request ID, and timestamp. Application code may append but not update/delete audit rows through v1 APIs.

### AD-12 - Shared contracts are generated from backend schemas

- **Binds:** frontend API layer, UX states, story implementation
- **Prevents:** Axios DTOs drifting from Pydantic responses
- **Rule:** Pydantic schemas define the JSON contract; OpenAPI is generated from FastAPI and used to type or validate the frontend client. Error codes are stable strings, not parsed message text.

### AD-13 - Secrets and environment policy are externalized

- **Binds:** local, test, staging, and production deployment
- **Prevents:** credentials committed in source or frontend bundles
- **Rule:** Backend secrets come from environment/secret management; frontend receives only `VITE_API_BASE_URL` and non-sensitive public configuration. `.env.example` contains placeholders only. The supplied development password is local setup data and must not be treated as a production secret.

### AD-14 - Observability follows request and domain boundaries

- **Binds:** error handling, reliability, security, operations
- **Prevents:** debugging without correlation or logs containing credentials
- **Rule:** Each request gets a correlation ID. Structured logs record route, actor ID/role where safe, result, latency, and domain event; passwords, tokens, and unnecessary location details are redacted.

### AD-15 - No microservices before measured need

- **Binds:** all v1 modules and deployment
- **Prevents:** distributed transactions, duplicated auth, and premature operational complexity
- **Rule:** Identity, Rides, Drivers, Admin, Fare, and Routing remain modules in one deployable backend. Split only after a measured scaling or ownership constraint is documented and the data ownership boundary is explicit.

### AD-16 - Estimate identity is server-bound

- **Binds:** FR-4, FR-5; estimate and booking APIs
- **Prevents:** booking with a stale, altered, or mismatched route/pricing response
- **Rule:** `POST /rides/estimate` creates an expiring `ride_estimates` record and returns an opaque `estimate_id`. Booking accepts only that ID for the authenticated Customer, verifies expiry and an exact normalized input hash, and copies the immutable routing/pricing snapshot into the Ride transaction.

## Consistency Conventions

| Concern | Convention |
|---|---|
| Naming | Python `snake_case`; React components `PascalCase`; API paths plural nouns under `/api/v1`; status constants uppercase; DB tables plural snake_case. |
| Status wire values | Canonical lowercase strings: `pending`, `driver_assigned`, `started`, `completed`, `cancelled`; `accepted` is an action result label only. |
| Idempotency | Client sends `Idempotency-Key` on POST `/rides`, accept, reject, release, start, complete, cancel, assign, block, unblock, approve, and user activation. Canonical request hash is sorted-key JSON with normalized ISO timestamps and no headers. Concurrent first writers serialize on the unique key. |
| IDs | UUIDs at API boundaries and primary keys; do not expose sequential internal IDs. |
| Time | Store UTC `DATETIME(6)`; serialize ISO 8601 with `Z`; display the configured service timezone in UI. |
| Money | `Decimal` / `DECIMAL(12,2)` plus `currency`; never float. |
| API envelope | Success responses use resource/data fields; errors use `{success:false,message,error_code,details?,request_id}`. |
| Validation | Pydantic validates shape; domain services validate invariants; database constraints enforce uniqueness and referential integrity. |
| Data & formats | JSON bodies use `data` for one resource and `data` + `meta` for lists; list `meta` includes `next_cursor`; mutations return the canonical resource or 204; request IDs are always returned in `X-Request-ID` and error bodies. |
| Transactions | Service owns transaction scope; repository does not commit independently. |
| Errors | Typed domain exceptions map centrally to 400/401/403/404/409/422/429/500. |
| Auth | `get_current_user` authenticates; `require_role` authorizes; ownership checks remain in services. |
| Frontend state | Auth in `AuthContext`; server data owned by feature hooks; local form state stays in the page/feature. |
| Events | Domain transitions append audit events in the same transaction; no event bus in v1. |
| Projections | Pydantic response schemas are role-specific; customer, driver, and admin projections whitelist fields rather than serializing ORM models. |
| Pagination | Cursor pagination for rides/users/drivers; bounded page size; stable sort by created time plus UUID. |
| Currency/config | Service area, timezone, currency, routing provider, and pricing version are configuration or database data, never UI constants. |

## Stack

| Name | Version / policy |
|---|---|
| Python | 3.12+; pin exact patch version in toolchain config |
| FastAPI | Current supported release pinned in `requirements.txt` |
| Pydantic | Current FastAPI-compatible major version |
| SQLAlchemy | 2.x style ORM |
| Alembic | Current compatible release for migrations |
| MySQL | 8.0+ |
| Uvicorn | Current supported release |
| React | 18+ compatible with project tooling; pin exact version |
| Vite | Current supported release; pin exact version |
| React Router DOM | Current supported release; pin exact version |
| Axios | Current supported release; pin exact version |
| Browser baseline | Current Chrome, Edge, Firefox, Safari; WCAG 2.2 AA target |

Exact package versions are implementation-owned and must be verified against current official release notes before installation; this spine intentionally avoids stale patch numbers.

## Structural Seed

### System and deployment

```mermaid
flowchart TB
  Browser[Browser: React/Vite static assets]
  CDN[Static hosting/CDN]
  API[FastAPI/Uvicorn stateless API replicas]
  DB[(Managed MySQL 8)]
  Route[Geocoding/routing provider]
  Logs[Structured logs/metrics]
  Browser --> CDN
  Browser --> API
  API --> DB
  API --> Route
  API --> Logs
```

Local: Vite dev server + Uvicorn + local MySQL. Staging/production: HTTPS reverse proxy, static frontend hosting, stateless API replicas, managed MySQL with backups, environment secret store, and centralized logs.

### Backend tree

```text
backend/
  app/
    main.py                 # app factory, middleware, router registration
    core/                   # settings, security, exception types
    database/               # engine, session, Base, migration integration
    models/                 # SQLAlchemy persistence models
    schemas/                # Pydantic request/response contracts
    routers/                # thin HTTP adapters by bounded module
    services/               # use cases and transaction orchestration
    domain/                 # state machine, fare, eligibility policies
    repositories/           # repository ports and SQLAlchemy adapters
    dependencies/           # auth/session/role/request dependencies
    integrations/           # routing provider adapter
    middleware/             # correlation ID, error/log context
    utils/                  # narrowly shared helpers
  migrations/               # Alembic revisions
  tests/
    unit/                   # domain and service policy tests
    integration/            # DB/repository/API tests
    contract/               # OpenAPI/error contract tests
  requirements.txt
  .env.example
  README.md
```

### Frontend tree

```text
frontend/
  src/
    api/                    # Axios instance, generated/manual API functions
    components/
      common/               # Button, Input, Dialog, Toast, Skeleton, EmptyState
      layout/               # PublicNav, CustomerNav, RoleShell, AdminSidebar
      ride/                 # LocationSearch, VehicleCard, RideCard, StatusTimeline
    features/
      auth/                 # auth API, AuthContext, session hooks
      booking/              # booking state, estimate/confirm hooks
      rides/                # ride list/detail/cancel hooks
      driver/               # availability/request/lifecycle hooks
      admin/                # users/drivers/rides/stats hooks
    pages/                  # route-level composition only
    routes/                 # router, ProtectedRoute, RoleRoute
    hooks/                  # reusable behavioral hooks
    constants/              # non-sensitive UI constants and route names
    utils/                 # formatting, error normalization, accessibility helpers
    styles/                 # DESIGN.md tokens and global styles
    types/                  # generated API types if used
    App.jsx
    main.jsx
  .env.example
```

### Core entity relationships

```mermaid
erDiagram
  USERS ||--o| DRIVERS : has
  USERS ||--o{ RIDES : requests
  DRIVERS ||--o{ RIDES : assigned_to
  VEHICLE_TYPES ||--o{ DRIVERS : configures
  VEHICLE_TYPES ||--o{ RIDES : prices
  RIDES ||--o{ RIDE_STATUS_EVENTS : records
  USERS ||--o{ AUDIT_EVENTS : acts
  USERS {
    uuid id PK
    string role
    string email UK
    string username UK
  }
  DRIVERS {
    uuid id PK
    uuid user_id FK
    uuid vehicle_type_id FK
  }
  RIDES {
    uuid id PK
    uuid customer_id FK
    uuid driver_id FK
    uuid vehicle_type_id FK
    string status
    decimal estimated_fare
  }
```

### Database schema seed

**users**

- `id CHAR(36) PK`
- `full_name VARCHAR(120) NOT NULL`
- `username VARCHAR(50) NOT NULL UNIQUE`
- `email VARCHAR(255) NOT NULL UNIQUE`
- `phone VARCHAR(30) NOT NULL`
- `hashed_password VARCHAR(255) NOT NULL`
- `role ENUM('customer','driver','admin') NOT NULL DEFAULT 'customer'`
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at`, `updated_at` UTC `DATETIME(6)`
- Index `(role, is_active)`

**drivers**

- `id CHAR(36) PK`
- `user_id CHAR(36) NOT NULL UNIQUE FK users.id`
- `vehicle_type_id CHAR(36) NOT NULL FK vehicle_types.id`
- `vehicle_number VARCHAR(40) NOT NULL UNIQUE`
- `license_number VARCHAR(80) NOT NULL UNIQUE`
- `is_verified BOOLEAN NOT NULL DEFAULT FALSE`
- `is_available BOOLEAN NOT NULL DEFAULT FALSE`
- `blocked_at`, `verified_at`, `created_at`, `updated_at`
- Index `(is_verified, is_available)`

**refresh_tokens**

- `id CHAR(36) PK`, `user_id CHAR(36) NOT NULL FK users.id`
- `token_hash CHAR(64) NOT NULL UNIQUE`, `family_id CHAR(36) NOT NULL`
- `expires_at DATETIME(6) NOT NULL`, `rotated_at DATETIME(6) NULL`, `revoked_at DATETIME(6) NULL`, `created_at DATETIME(6) NOT NULL`
- Index `(user_id, family_id, revoked_at)`; reuse detection revokes the entire family

**vehicle_types**

- `id CHAR(36) PK`
- `code VARCHAR(20) NOT NULL UNIQUE` for bike/auto/mini/sedan/suv
- `display_name VARCHAR(40) NOT NULL`
- `base_fare DECIMAL(12,2) NOT NULL`
- `price_per_km DECIMAL(12,2) NOT NULL`
- `currency CHAR(3) NOT NULL`
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `pricing_version INT NOT NULL DEFAULT 1`
- `updated_at`

**ride_estimates**

- `id CHAR(36) PK`
- `customer_id CHAR(36) NOT NULL FK users.id`
- normalized route input hash, Pickup/Destination labels and coordinates
- `vehicle_type_id CHAR(36) NOT NULL FK vehicle_types.id`
- distance, duration, base fare, per-km rate, estimated fare, currency, pricing version
- routing provider/reference metadata sufficient for support, with sensitive data redacted
- `expires_at DATETIME(6) NOT NULL`, `consumed_at DATETIME(6) NULL`, `created_at`
- Index `(customer_id, expires_at)`

**rides**

- `id CHAR(36) PK`
- `booking_code VARCHAR(20) NOT NULL UNIQUE`
- `customer_id CHAR(36) NOT NULL FK users.id`
- `driver_id CHAR(36) NULL FK drivers.id`
- `vehicle_type_id CHAR(36) NOT NULL FK vehicle_types.id`
- `pickup_label VARCHAR(255) NOT NULL`
- `pickup_lat DECIMAL(9,6) NULL`, `pickup_lng DECIMAL(9,6) NULL`
- `destination_label VARCHAR(255) NOT NULL`
- `destination_lat DECIMAL(9,6) NULL`, `destination_lng DECIMAL(9,6) NULL`
- `pickup_time DATETIME(6) NOT NULL`
- `estimated_distance_km DECIMAL(10,3) NOT NULL`
- `estimated_duration_minutes INT NOT NULL`
- `estimated_fare DECIMAL(12,2) NOT NULL`
- `final_fare DECIMAL(12,2) NULL`
- `base_fare DECIMAL(12,2) NOT NULL`
- `price_per_km DECIMAL(12,2) NOT NULL`
- `currency CHAR(3) NOT NULL`
- `pricing_version INT NOT NULL`
- `estimate_id CHAR(36) NOT NULL UNIQUE FK ride_estimates.id`
- `status ENUM('pending','driver_assigned','started','completed','cancelled') NOT NULL`
- `cancel_reason VARCHAR(255) NULL`
- `version INT NOT NULL DEFAULT 0`
- `created_at`, `updated_at`, `started_at`, `completed_at`, `cancelled_at`
- Indexes `(customer_id, created_at)`, `(driver_id, status, created_at)`, `(status, created_at)`

**ride_status_events**

- `id CHAR(36) PK`
- `ride_id CHAR(36) NOT NULL FK rides.id`
- `from_status VARCHAR(32) NULL`
- `to_status VARCHAR(32) NOT NULL`
- `actor_user_id CHAR(36) NOT NULL FK users.id`
- `reason VARCHAR(255) NULL`
- `created_at DATETIME(6) NOT NULL`
- Index `(ride_id, created_at)`

**audit_events**

- `id CHAR(36) PK`
- `actor_user_id CHAR(36) NULL FK users.id`
- `action VARCHAR(80) NOT NULL`
- `entity_type VARCHAR(40) NOT NULL`
- `entity_id CHAR(36) NOT NULL`
- `request_id VARCHAR(80) NULL`
- `metadata JSON NULL` with redaction policy
- `created_at DATETIME(6) NOT NULL`
- Index `(entity_type, entity_id, created_at)`, `(actor_user_id, created_at)`

**idempotency_records**

- `id CHAR(36) PK`
- `actor_user_id CHAR(36) NOT NULL FK users.id`
- `method VARCHAR(10) NOT NULL`, `path_template VARCHAR(160) NOT NULL`, `idempotency_key VARCHAR(120) NOT NULL`
- `request_hash CHAR(64) NOT NULL`, `response_status SMALLINT NULL`, `response_body JSON NULL`
- `created_at DATETIME(6) NOT NULL`, `expires_at DATETIME(6) NOT NULL`
- Unique `(actor_user_id, method, path_template, idempotency_key)`; purge expired records by job

Foreign-key policy: preserve historical Rides and audit records. Soft-block users/drivers by status; do not cascade-delete users into Rides. `drivers.user_id` uses `RESTRICT`; `rides.customer_id`, `rides.driver_id`, and audit actor references use `RESTRICT` or nullable `SET NULL` only after an explicit retention policy. Vehicle types cannot be deleted if referenced; deactivate them instead.

## Ride State Machine

```mermaid
stateDiagram-v2
  [*] --> PENDING: customer creates ride
  PENDING --> DRIVER_ASSIGNED: driver accepts / admin assigns
  PENDING --> CANCELLED: customer/admin cancels
  DRIVER_ASSIGNED --> STARTED: assigned driver starts
  DRIVER_ASSIGNED --> CANCELLED: customer/admin cancels
  DRIVER_ASSIGNED --> PENDING: driver releases before start [approved policy]
  STARTED --> COMPLETED: assigned driver completes
  COMPLETED --> [*]
  CANCELLED --> [*]
```

- Customer: create `PENDING`; cancel `PENDING` or `DRIVER_ASSIGNED`.
- Verified assigned Driver: start `DRIVER_ASSIGNED`; complete `STARTED`; release only if the approved reassignment policy permits it.
- Eligible Driver: accept `PENDING` atomically.
- Admin: assign `PENDING`; cancel non-terminal Ride under policy; approve/block Drivers.
- No actor can change `STARTED`, `COMPLETED`, or `CANCELLED` backward.
- Invalid transitions return `409 RIDE_INVALID_TRANSITION` and leave the row unchanged.
- Concurrent accept/assign uses row locking or optimistic version check; one command wins and the other returns `409 RIDE_ALREADY_ASSIGNED`.
- Driver rejection is a command, not a persisted status. For an unassigned request, v1 records a `ride_status_events` row with `from_status = PENDING`, `to_status = PENDING`, action `driver_rejected` in audit metadata, and leaves the Ride `PENDING` for reassignment. Release is a separate command allowed only from `DRIVER_ASSIGNED` before start; it clears `driver_id`, sets the Driver unavailable/available state according to the availability policy, records the release audit event, and returns the Ride to `PENDING`. Timeout policy remains deferred.

## API Architecture

Base URL: `/api/v1`. JSON uses ISO UTC timestamps, UUIDs, explicit currency, and stable `error_code` values.

### Authentication

| Method | Path | Role | Request | Response |
|---|---|---|---|---|
| POST | `/auth/register` | Public | full_name, username, email, phone, password, confirm_password | 201 user summary |
| POST | `/auth/login` | Public | identifier, password | 200 access session + user |
| GET | `/auth/me` | Authenticated | none | current user |
| POST | `/auth/logout` | Authenticated | none | 204; session invalidation policy |
| POST | `/auth/refresh` | Authenticated/session | refresh cookie if enabled | new access session |

### Customer and shared Rides

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/users/me` | Authenticated | profile |
| PATCH | `/users/me` | Authenticated | update name/phone |
| POST | `/users/me/change-password` | Authenticated | change password |
| POST | `/rides/estimate` | Customer | route + Vehicle type estimate |
| POST | `/rides` | Customer | create `PENDING` Ride; idempotency key |
| GET | `/rides` | Customer/Admin | customer-scoped list; Admin may filter |
| GET | `/rides/:ride_id` | Customer/Admin/assigned Driver | authorized detail |
| POST | `/rides/:ride_id/cancel` | Customer/Admin | cancel eligible Ride |

Estimate request:

```json
{"pickup":{"label":"...","lat":0.0,"lng":0.0},"destination":{"label":"...","lat":0.0,"lng":0.0},"vehicle_type":"sedan"}
```

Estimate response:

```json
{"data":{"estimate_id":"uuid","distance_km":"8.400","duration_minutes":24,"estimated_fare":"206.00","currency":"INR","pricing_version":1,"expires_at":"2026-08-20T12:00:00Z"}}
```

Ride creation request is `{ "estimate_id":"uuid", "pickup_time":"2026-08-20T12:30:00Z" }`; route and pricing values are read from the server-owned estimate. Ride response always includes `id`, `booking_code`, route labels, Vehicle type, status, estimate/final fare, timestamps, and actor-appropriate Driver summary.

Success contracts are `{ "data": resource }` for one resource, `{ "data": [resource], "meta": { "next_cursor": "..." } }` for lists, and 204 with no body for successful logout. Driver fields are never serialized from ORM objects; each role has an explicit Pydantic projection.

### Driver

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/drivers/me` | Driver | profile and verification |
| PATCH | `/drivers/me/availability` | Driver | set availability |
| GET | `/drivers/me/rides/available` | Driver | eligible Pending requests |
| GET | `/drivers/me/rides` | Driver | assigned/completed history |
| POST | `/drivers/me/rides/:ride_id/accept` | Driver | atomic assignment |
| POST | `/drivers/me/rides/:ride_id/reject` | Driver | record rejection/requeue |
| POST | `/drivers/me/rides/:ride_id/release` | assigned Driver | clear assignment and requeue before start |
| POST | `/drivers/me/rides/:ride_id/start` | assigned Driver | start |
| POST | `/drivers/me/rides/:ride_id/complete` | assigned Driver | complete |
| GET | `/drivers/me/earnings` | Driver | completed totals |

### Admin

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/admin/dashboard` | Admin | counts and revenue |
| GET | `/admin/users` | Admin | search/list users |
| POST | `/admin/users/:user_id/block` | Admin | block user with reason |
| POST | `/admin/users/:user_id/unblock` | Admin | unblock user |
| POST | `/admin/users/:user_id/activate` | Admin | activate user |
| GET | `/admin/drivers` | Admin | list/filter Drivers |
| POST | `/admin/drivers/:driver_id/approve` | Admin | verify Driver |
| POST | `/admin/drivers/:driver_id/block` | Admin | block Driver |
| GET | `/admin/rides` | Admin | search/filter all Rides |
| POST | `/admin/rides/:ride_id/assign` | Admin | assign eligible Driver |
| POST | `/admin/rides/:ride_id/cancel` | Admin | operational cancellation |

Common errors: `VALIDATION_ERROR` 422, `AUTHENTICATION_REQUIRED` 401, `FORBIDDEN` 403, `RESOURCE_NOT_FOUND` 404, `RIDE_INVALID_TRANSITION` 409, `RIDE_ALREADY_ASSIGNED` 409, `ESTIMATE_EXPIRED` 409, `ROUTING_PROVIDER_UNAVAILABLE` 503, `RATE_LIMITED` 429, `INTERNAL_ERROR` 500.

## Authentication and Authorization Flow

Use Argon2id through a maintained password library; never store plaintext. v1 uses `ride_access` as a short-lived HttpOnly, Secure, SameSite=Lax cookie plus `ride_refresh` as a rotated HttpOnly, Secure, SameSite=Lax cookie. Only the refresh-token hash is stored in `refresh_tokens`, keyed by token family and user, with expiry, rotation, revocation, and reuse detection. The server issues a non-HttpOnly `ride_csrf` cookie; every state-changing request must echo it in `X-CSRF-Token`. Logout revokes the refresh-token family and clears all three cookies. The UI omits Remember me until a longer-lived session policy is explicitly approved; long-lived JWTs never use localStorage.

```text
Request
  -> correlation ID middleware
  -> JWT/session dependency verifies signature, expiry, and revocation
  -> get_current_user loads active user
  -> require_role(customer|driver|admin)
  -> service checks ownership/assignment/eligibility
  -> repository transaction
```

Frontend owns only session-derived user state in `AuthContext`. Axios sends credentials and the CSRF header for cookie auth, normalizes API errors, and on one 401 attempts refresh once before clearing auth and redirecting to Login. ProtectedRoute checks authentication; RoleRoute checks role for navigation only; backend remains authoritative.

## Fare Calculation Architecture

Use database-backed `vehicle_types`, not Python-only pricing. Pricing is operational data that Admin or migrations may change, and AD-7 requires a versioned snapshot.

```text
EstimateService
  -> validate route and service area
  -> RoutingPort.get_route()
  -> VehiclePricingRepository.get_active(vehicle_type)
  -> FarePolicy.calculate(base + distance_km * price_per_km)
  -> round Decimal to 2 places
  -> return estimate with pricing_version and expiry
```

The initial configured examples are Bike 20 + 8/km, Auto 30 + 10/km, Mini 50 + 12/km, Sedan 80 + 15/km, SUV 120 + 20/km. Currency, minimum fare, tax, and rounding policy must be configured before production use. `final_fare` remains null until completion if v1 has no payment/adjustment policy.

## Request and Data Flows

### Login

```text
Login form -> auth API -> Pydantic validation -> AuthService
  -> password hash verify -> session/token issue -> response schema
  -> AuthContext user state -> redirect by role
```

### Booking

```text
Route form -> estimate hook -> POST /rides/estimate
  -> auth dependency -> schema validation -> EstimateService
  -> RoutingPort + pricing repository -> response
  -> review state -> POST /rides with idempotency key
  -> auth + schema -> RideService transaction
  -> persist Ride + status event + audit event -> response
  -> booking success state / My Rides cache update
```

### Driver acceptance

```text
Driver request row -> POST /drivers/me/rides/{id}/accept
  -> auth + driver role -> RideTransitionService transaction
  -> lock/version check -> eligibility policy -> assign + event + audit
  -> response -> invalidate driver/customer/admin ride queries
```

### Driver completion

```text
Complete action -> POST /drivers/me/rides/{id}/complete
  -> auth + assigned-driver check -> transition policy
  -> calculate/store final fare if policy exists
  -> update Ride + status event + audit atomically
  -> response -> refresh summaries and history
```

## Error Handling Strategy

All errors are produced centrally and retain a stable machine code:

```json
{
  "success": false,
  "message": "This ride has already started.",
  "error_code": "RIDE_INVALID_TRANSITION",
  "details": {"current_status":"started","requested_action":"cancel"},
  "request_id": "req_01..."
}
```

- Pydantic validation: 422 with field details.
- Authentication: 401 with generic credential/session wording.
- Authorization/ownership: 403 or 404 according to resource-enumeration policy; do not disclose another user's Ride.
- Not found: 404 stable resource code.
- Business conflict/concurrency: 409 with current safe state.
- Routing/provider: 502/503 typed retryable error; no fare fallback unless a product-approved fallback exists.
- Database/infrastructure: rollback, log correlation ID, return generic 500/503.
- Frontend maps error codes to inline field/form messages; Toast is supplementary, never the only critical message.

Estimate booking rejects an expired, consumed, mismatched, or unauthorized `estimate_id` with `409 ESTIMATE_EXPIRED`, `409 ESTIMATE_ALREADY_USED`, `409 ESTIMATE_INPUT_MISMATCH`, or `403 FORBIDDEN` respectively.

## Security Strategy

- Argon2id/bcrypt password hashing with work factor appropriate to deployment.
- Secret key, database credentials, routing API keys, and refresh-token signing keys supplied through environment/secret manager; rotate without source changes.
- CORS allowlist exact frontend origins; no wildcard credentials. HTTPS required outside local development.
- SQLAlchemy parameterization and Pydantic validation; never concatenate SQL or trust client role/status/fare fields.
- Server-side ownership, role, Driver eligibility, and state transition checks.
- Login, refresh, estimate, and mutation rate limits; account lockout/slowdown policy for repeated credential failures.
- HttpOnly Secure SameSite=Lax cookies for browser sessions; double-submit CSRF cookie/header protection for every state-changing request.
- Redact passwords, tokens, raw provider credentials, and unnecessary precise location data in logs.
- Security headers, dependency scanning, migration review, backups, least-privilege DB user, and production debug disabled.
- Admin actions and Ride transitions append audit events.

## Environment Configuration

**Backend `.env.example`**

```env
APP_ENV=development
API_PREFIX=/api/v1
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=ride_app
MYSQL_PASSWORD=replace_with_local_secret
MYSQL_DATABASE=ride_booking_db
DATABASE_URL=mysql+pymysql://ride_app:replace_with_local_secret@localhost:3306/ride_booking_db
SECRET_KEY=replace_with_long_random_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
CORS_ORIGINS=http://localhost:5173
ROUTING_PROVIDER=replace_with_provider
ROUTING_API_KEY=replace_with_provider_key
SERVICE_TIMEZONE=UTC
CURRENCY=INR
```

**Frontend `.env.example`**

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Do not commit `.env`. Do not put `MYSQL_PASSWORD`, `SECRET_KEY`, or routing keys in frontend variables or source. For local MySQL, create a least-privilege `ride_app` user rather than using root where practical.

## Development Roadmap

1. **Foundation:** repository layout, settings, Alembic, MySQL connection, health endpoint, CORS, request IDs, CI lint/test.
2. **Identity:** users, password hashing, sessions/JWT, `get_current_user`, role dependencies, registration/login/profile tests.
3. **Domain core:** Vehicle types, routing port/mock adapter, FarePolicy, Ride model, transition policy, audit/status events.
4. **Customer vertical slice:** estimate, booking, list/detail/cancel APIs and the React Route -> Vehicle -> Review -> confirmation flow.
5. **Driver vertical slice:** Driver profile/approval, availability, request list, accept/reject/start/complete with concurrency tests.
6. **Admin vertical slice:** dashboard counts, user/Driver management, Ride filtering/assignment/cancellation, audit visibility.
7. **Hardening:** OpenAPI client/types, contract tests, authorization matrix, error states, accessibility, rate limits, logs, migrations, seed data.
8. **Deployment:** staging environment, managed MySQL backups, HTTPS, secret manager, frontend hosting, API health/readiness, rollback procedure.

Operational minimums: `/health/live` checks process liveness without dependencies; `/health/ready` checks database connectivity and migration compatibility. Production backups are daily with a documented restore drill; migration deploys are forward-only and rollback uses a compatible application version plus corrective migration. Routing provider calls have timeouts, bounded retries, circuit-breaker behavior, and quota/error metrics.

Each phase ships a tested vertical slice; no phase is considered complete from folder creation alone.

## Architecture Decision Records

### ADR-1 - Modular monolith first

- **Decision:** Keep all v1 domains in one FastAPI deployable backend with explicit module boundaries.
- **Why:** The portfolio MVP has one data owner and modest operational scale; transactions remain simple.
- **Alternatives:** Microservices would isolate scaling but add distributed auth, contracts, and transaction complexity.
- **Trade-off:** A later split requires maintaining module boundaries and extracting a domain deliberately.

### ADR-2 - Database-backed vehicle pricing

- **Decision:** Store active pricing in `vehicle_types` and snapshot it on each Ride.
- **Why:** Pricing changes without redeploying and history remains reproducible.
- **Alternatives:** Python constants are simpler but require deployment for operational changes and can corrupt historical interpretation.
- **Trade-off:** Requires migrations/admin controls and version handling.

### ADR-3 - Server-owned Ride transition service

- **Decision:** One service owns all Ride transitions and audit writes.
- **Why:** Three roles touch one lifecycle and concurrency is a correctness boundary.
- **Alternatives:** Router-local updates are shorter initially but guarantee drift.
- **Trade-off:** More ceremony for simple endpoints; substantially safer behavior.

### ADR-4 - Cookie-based browser session recommendation

- **Decision:** Prefer short-lived access plus rotated refresh in HttpOnly Secure SameSite cookies; never long-lived localStorage JWTs.
- **Why:** Reduces token theft exposure in a browser portfolio project.
- **Alternatives:** In-memory access token is simpler but loses sessions on refresh; localStorage is easy but exposed to XSS.
- **Trade-off:** Cookie auth requires CSRF handling and refresh-token persistence.

### ADR-5 - Routing provider adapter

- **Decision:** Hide geocoding/routing behind `RoutingPort` and a provider adapter.
- **Why:** Provider choice is still open and outages must be typed, not embedded in booking logic.
- **Alternatives:** Direct SDK use is quicker but creates lock-in and test difficulty.
- **Trade-off:** One interface and adapter must be maintained.

## UX/Architecture Reconciliation

- UX asks for `Remember me`; architecture does not promise it until a secure refresh/session policy is approved. The UI must omit it or label it accurately.
- UX uses refresh-based status visibility; architecture keeps status authoritative in MySQL and does not introduce WebSockets in v1.
- UX shows Estimated fare and optional Final fare; architecture preserves fixed-point fare snapshots and does not imply payment.
- UX uses mobile cards and desktop tables; the API returns the same semantic resource, with presentation-specific projection allowed only in response schemas.
- UX asks for a premium hero and app promotion; architecture treats app promotion as static/non-functional v2 content and keeps the booking CTA first.

## Capability -> Architecture Map

| Capability | Lives in | Governed by |
|---|---|---|
| Identity and access | `auth` router/service, `core/security`, `dependencies` | AD-1, AD-6, AD-13 |
| Customer booking | `rides` router/service, `domain/fare`, `integrations/routing` | AD-1, AD-7, AD-8, AD-9, AD-10 |
| Ride history/cancellation | `rides` service/repository | AD-2, AD-5, AD-10 |
| Driver operations | `drivers` router/service, `domain/ride_state` | AD-2, AD-3, AD-4 |
| Admin management | `admin` router/service, `audit` repository | AD-6, AD-11 |
| Shared API/UI contract | Pydantic/OpenAPI and `frontend/src/api` | AD-12 |
| Responsive visual system | `frontend/src/styles`, common/layout components | UX `DESIGN.md` and `EXPERIENCE.md` |
| Observability/deployment | middleware, settings, CI/CD, hosting | AD-13, AD-14, AD-15 |

## Deferred

- Routing/geocoding provider, quotas, service-area polygon, and failure fallback.
- Currency/timezone/operating-hours product values and final fare rounding/minimum policy.
- Payment/cash/receipt/refund flows; explicitly out of v1.
- Exact refresh-token persistence, CSRF implementation, and remember-me policy before auth implementation.
- Driver onboarding evidence and self-service registration; v1 assumes Admin-controlled profiles.
- Rejection timeout/reassignment policy beyond deterministic requeue.
- Notifications, live tracking, WebSockets, chat, ratings, navigation, payouts, and multi-city operations.
- Exact cloud vendor, CI provider, and managed routing/database service; deployment topology is defined, vendor selection is implementation-owned.
- Exact library patch versions; verify current official releases at implementation time.

## Final Implementation Checklist

- [ ] Create backend/frontend skeleton matching the structural seed.
- [ ] Add settings validation that fails fast when required secrets/config are missing.
- [ ] Add Alembic migrations for all tables, indexes, enums, and constraints.
- [ ] Implement domain tests for every valid/invalid Ride transition.
- [ ] Implement authorization matrix tests for Customer, Driver, Admin, and anonymous actors.
- [ ] Add routing mock adapter and provider contract tests before selecting a live provider.
- [ ] Add Decimal fare tests, pricing-version snapshots, expiry, and currency assertions.
- [ ] Add idempotency/concurrency tests for booking and Driver acceptance.
- [ ] Generate or validate frontend API types from FastAPI OpenAPI.
- [ ] Implement UX loading, empty, error, permission, session-expired, and reduced-motion states.
- [ ] Run keyboard/screen-reader accessibility checks and responsive viewport checks.
- [ ] Configure CORS, HTTPS, secure cookies/CSRF, rate limits, security headers, and secret storage.
- [ ] Configure structured logs, correlation IDs, health/readiness checks, backups, and rollback.
- [ ] Verify current package versions and run dependency/security scans.
- [ ] Complete staging end-to-end flow: register -> login -> estimate -> book -> assign/accept -> start -> complete -> history.
