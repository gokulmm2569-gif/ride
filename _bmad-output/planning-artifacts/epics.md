---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-ride-2026-08-20/prd.md
  - _bmad-output/planning-artifacts/architecture/architecture-ride-2026-08-20/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-ride-2026-08-20/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-ride-2026-08-20/EXPERIENCE.md
---

# RideNow - Epic Breakdown

## Overview

This document decomposes the RideNow PRD, UX contracts, and finalized architecture into dependency-ordered implementation epics and stories. It preserves the approved modular-monolith architecture, server-owned Ride lifecycle, cookie/CSRF session model, immutable estimate binding, and responsive UX contract.

## Requirements Inventory

### Functional Requirements

- FR1: Visitors can register Customer accounts with required identity fields, valid email, matching password confirmation, one-way password hashing, and duplicate username/email conflict handling.
- FR2: Registered users can authenticate, receive a secure session, access only authorized role surfaces, and log out with session invalidation.
- FR3: Authenticated users can view/update full name and phone and change password after current-password verification.
- FR4: Customers can submit Pickup location, Destination, and Vehicle type within the Service area to receive distance, duration, and Estimated fare.
- FR5: Customers can confirm a valid, unexpired estimate to create one Pending Ride with booking ID and persisted route/pricing snapshot.
- FR6: Customers can list/view only their own Rides and cancel Pending or Driver Assigned Rides before Started.
- FR7: Admins can manage Driver profiles and approval/blocking; only verified active Drivers can become available or operate Rides.
- FR8: Verified available Drivers can view eligible Pending Rides and accept one atomically with concurrency protection.
- FR9: Drivers can reject available requests; assigned Drivers can release before start according to the approved requeue behavior.
- FR10: Assigned Drivers can start Driver Assigned Rides and complete Started Rides; invalid actors/transitions are rejected.
- FR11: Admins can search/list, activate, block, unblock users, approve/block Drivers, and inspect audit data without exposing passwords.
- FR12: Admins can list/filter Rides, assign eligible Drivers, and cancel Rides under policy.
- FR13: Admins can view persisted user, Driver, Ride, Pending, Completed, and recorded-revenue statistics with reporting timestamp/timezone.
- FR14: Customer, Driver, and Admin surfaces expose the same persisted Ride status/timestamps, with append-only transition/audit events and no invalid transitions.

### NonFunctional Requirements

- NFR1 Security: Argon2id password hashing, externalized secrets, server-side authorization, sensitive-field exclusion, rate limiting, secure cookies, CSRF protection, and HTTPS outside local development.
- NFR2 Privacy: Customers access only their own Ride data; Drivers access eligible/assigned data; Admin actions are auditable; logs redact credentials and unnecessary precise location data.
- NFR3 Reliability: Ride transitions are atomic, idempotent, concurrency-safe, and retry-safe.
- NFR4 Performance: Provisional p95 API under 500ms excluding routing; route estimate under 3 seconds; bounded provider timeout/retry/circuit behavior.
- NFR5 Accessibility: WCAG 2.2 AA target, keyboard operation, visible focus, labels, screen-reader announcements, reduced motion, and 200% text zoom support.
- NFR6 Compatibility: Current Chrome, Edge, Firefox, and Safari across responsive desktop/tablet/mobile breakpoints.
- NFR7 Observability/operations: Correlation IDs, structured redacted logs, health/live and health/ready endpoints, backups, restore drill, migration compatibility, rollback, and provider metrics.

### Additional Requirements

- Use React/Vite, React Router DOM, Axios, Context API, FastAPI, SQLAlchemy 2.x, Pydantic, Alembic, Uvicorn, MySQL 8+, and a maintained Argon2id password library; verify and lock exact package versions during foundation.
- Keep a layered modular monolith with hexagonal boundaries; routers are thin, services own transactions, domain policies own fare/lifecycle rules, and repositories own persistence adapters.
- All mutation flows use versioned `/api/v1` endpoints; OpenAPI/Pydantic schemas are the shared contract.
- RideTransitionService is the sole Ride lifecycle mutation owner.
- Persist only `pending`, `driver_assigned`, `started`, `completed`, and `cancelled`; `accepted` is an action/result label.
- Server owns Driver eligibility, Customer ownership, role authorization, state transitions, estimate expiry, idempotency, and concurrency.
- `ride_estimates` binds route/pricing inputs to booking through an opaque expiring estimate ID and normalized input hash.
- Money uses Decimal/DECIMAL(12,2), explicit currency, pricing versions, and immutable snapshots.
- Use a RoutingPort/provider adapter; provider failures never fabricate fares.
- Use append-only `ride_status_events` and `audit_events`.
- Use secure `ride_access`, `ride_refresh`, and `ride_csrf` cookies with refresh-token family rotation/reuse detection and `X-CSRF-Token` on state-changing requests.
- Use `Idempotency-Key` for POST `/rides`, accept, reject, release, start, complete, cancel, assign, block, unblock, approve, and user activation; persist request hash and replay response.
- Use role-specific Pydantic projections and response envelopes: `{data: resource}`, `{data: list, meta: {next_cursor}}`, and stable error codes.
- Database includes users, drivers, refresh_tokens, vehicle_types, ride_estimates, rides, ride_status_events, audit_events, and idempotency_records with historical-record preservation.
- Deployment uses local Vite/Uvicorn/MySQL and production HTTPS, static hosting/CDN, stateless API replicas, managed MySQL, secret management, logs, backups, and health/readiness checks.

### UX Design Requirements

- UX-DR1: Implement DESIGN.md tokens for mineral canvas, white surface, inverse ink, citrus primary action, semantic info/success/warning/error colors, Plus Jakarta Sans headings, DM Sans body, 4-64px spacing, 8/12/18px radii, and 48/52px controls.
- UX-DR2: Implement responsive 12-column desktop, 8-column tablet, and single-column mobile layouts with 1200px content max width and deliberate mobile redesign.
- UX-DR3: Implement public/customer navigation with Home, Book Ride, My Rides, Profile, Login/Register, keeping Book Ride visible on mobile.
- UX-DR4: Implement the Home booking anchor with route fields, vehicle preview, estimate preview, primary CTA, and supporting sections without delaying the booking action.
- UX-DR5: Implement auth forms with persistent labels, password visibility, validation summary, loading/disabled states, recovery/registration links, and no Remember me until the session policy supports it.
- UX-DR6: Implement the three-step booking flow Route -> Vehicle -> Review with recoverable back navigation and sticky desktop/stacked mobile summary.
- UX-DR7: Implement keyboard-navigable debounced location suggestions with route/service-area errors and preserved input on provider failure.
- UX-DR8: Implement single-select vehicle cards with capacity, fare, selected state, radio semantics, and accessible announcement.
- UX-DR9: Implement estimate summary and confirmation with Pickup location, Destination, Vehicle type, distance, duration, Estimated fare, timestamp, estimate ID binding, booking ID, Pending status, and My Rides action.
- UX-DR10: Implement customer dashboard and My Rides with upcoming/completed/cancelled filters, route-first Ride cards, empty states, Ride Detail timeline, and pre-start cancellation dialog.
- UX-DR11: Implement Driver Dashboard with verification/availability state, active Ride priority, available requests, accept/reject/release/start/complete actions, completed rides, and earnings summary.
- UX-DR12: Implement Admin Dashboard with sidebar/sheet navigation, operational counts, pending queue, user/Driver/Ride management, search/filter/pagination, eligible-driver assignment, and audited confirmation dialogs.
- UX-DR13: Implement global loading, empty, error, permission, session-expired, network-retry, and mutation feedback states; never imply a Ride was created before server confirmation.
- UX-DR14: Implement WCAG 2.2 AA behavior: labels, descriptions, field errors, focus rings, 44px targets, live regions, focus-trapped dialogs, keyboard tables/cards, 200% zoom, and reduced motion.
- UX-DR15: Implement concise RideNow voice/tone for estimates, pending, assignment, completion, errors, empty rides, cancellation, and booking success.

### FR Coverage Map

FR1: Epic 1 - Customer registration and account creation.
FR2: Epic 1 - Secure authentication, sessions, logout, and role access.
FR3: Epic 1 - Profile and password management.
FR4: Epic 2 - Route estimate, vehicle selection, distance, duration, and fare.
FR5: Epic 2 - Confirmed Pending Ride creation.
FR6: Epic 3 - Customer Ride detail, history, and eligible cancellation.
FR7: Epic 4 - Driver onboarding, verification, and eligibility.
FR8: Epic 4 - Available Ride discovery and atomic acceptance.
FR9: Epic 4 - Driver rejection and pre-start release/requeue.
FR10: Epic 4 - Driver start and completion workflow.
FR11: Epic 5 - Admin user and Driver management with auditability.
FR12: Epic 5 - Admin Ride filtering, assignment, and cancellation.
FR13: Epic 5 - Admin operational statistics and revenue reporting.
FR14: Epic 3 - Consistent Ride status/timeline across Customer, Driver, and Admin surfaces.

## Epic List

### Epic 1: Join RideNow and manage a trusted account

Customers, Drivers, and Admins can enter the correct role-controlled experience, manage their own account, and use secure sessions. This epic includes the minimum backend foundation, database identity models, migrations, cookie/CSRF session infrastructure, and frontend route protection needed to make the account capability complete.
**FRs covered:** FR1, FR2, FR3.
**Natural dependency:** First implementation epic; later epics consume its identity and authorization contracts.

### Epic 2: Request a ride with a clear estimate

An authenticated Customer can enter a valid route, choose a Vehicle type, receive a server-bound distance/duration/Estimated fare, review the details, and create one Pending Ride without duplicate booking.
**FRs covered:** FR4, FR5.
**Natural dependency:** Requires Epic 1 identity and the shared domain/database foundation; enables Customer Ride management and Driver operations.

### Epic 3: Follow and manage your rides

A Customer can see upcoming and historical Rides, inspect the persisted status timeline and fare, and cancel an eligible Ride before it starts. All role surfaces consume the same Ride status contract.
**FRs covered:** FR6, FR14.
**Natural dependency:** Requires Epic 2 to create Rides; its read/detail contract is also consumed by Epics 4 and 5.

### Epic 4: Let verified Drivers operate rides safely

A verified Driver can control availability, discover eligible requests, accept or reject them, release an assigned pre-start Ride when allowed, start the assigned Ride, complete it, and view completed work and earnings without crossing ownership boundaries.
**FRs covered:** FR7, FR8, FR9, FR10.
**Natural dependency:** Requires Epic 1 authorization and Epic 2 Ride/fare data; integrates with Epic 3 status/timeline behavior.

### Epic 5: Give Admins operational control

An Admin can manage user and Driver eligibility, inspect and filter all Rides, assign eligible Drivers, cancel under policy, and view trustworthy operational statistics and audit outcomes.
**FRs covered:** FR11, FR12, FR13.
**Natural dependency:** Requires the identity, Ride, Driver, audit, and status contracts from Epics 1-4.

### Epic 6: Deliver the premium responsive RideNow experience

Customers, Drivers, and Admins can complete the capabilities from Epics 1-5 through the approved responsive UX: design tokens, reusable components, role surfaces, booking stepper, loading/error/empty states, accessible interactions, and mobile-specific layouts.
**FRs covered:** FR1-FR14 through their user-facing surfaces; UX-DR1 through UX-DR15; NFR5 and NFR6.
**Natural dependency:** Implemented as vertical slices alongside Epics 1-5, with final cross-surface integration after the API contracts stabilize.

### Epic 7: Make RideNow reliable and ready to validate

The team can verify, operate, and deploy the complete RideNow flow with contract tests, lifecycle/concurrency tests, authorization tests, security controls, observability, health checks, backups, and a documented staging path.
**FRs covered:** Supports FR1-FR14; NFR1-NFR7.
**Natural dependency:** Test foundations begin in Epic 1 and continue throughout; final hardening depends on all functional epics.

## Epic 1: Join RideNow and Manage a Trusted Account

Customers, Drivers, and Admins can enter the correct role-controlled experience, manage their own account, and use secure sessions.

### Story 1.1: Initialize the Runnable Project Foundation

As a developer,
I want a runnable backend and frontend workspace with Docker-based local services,
So that later stories can be implemented and tested against stable application entry points.

**Acceptance Criteria:**

**Given** a clean development checkout
**When** the Docker Compose stack is started with environment values from `.env.example`
**Then** the backend, frontend, and MySQL services start successfully
**And** no credential is hardcoded in application source or committed environment files.

**Given** the backend service is running
**When** Uvicorn starts the FastAPI application
**Then** `GET /health/live` returns a successful liveness response
**And** the response exposes no secrets, credentials, or stack traces.

**Given** the frontend service is running
**When** the Vite application is opened at its development URL
**Then** the React application renders a non-empty root shell.

**Given** the approved architecture
**When** the initial folders are inspected
**Then** backend modules exist for `core`, `database`, `models`, `schemas`, `routers`, `services`, `domain`, `repositories`, `dependencies`, `integrations`, and `middleware`
**And** frontend modules exist for `api`, `components`, `features`, `pages`, `routes`, `hooks`, `constants`, `utils`, `styles`, and `types`.

**Given** the project foundation is created
**When** backend import/startup checks and the frontend build run
**Then** both checks pass without business features being required.

**Technical Notes:**

- Backend: `backend/app/main.py`, `backend/app/core/`, `backend/app/middleware/`.
- Frontend: `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/routes/`.
- Add `docker-compose.yml`, backend/frontend Dockerfiles, `.dockerignore` files, and safe `.env.example` files.
- Compose should provide backend, frontend, and MySQL services with a persistent local database volume and health-aware startup ordering.
- Database readiness and migrations are implemented in later stories; this story only makes the MySQL service reachable.
- Preserve AD-1, AD-13, and AD-15 from the architecture spine.

**Dependencies:** None.

**Definition of Done:**

- [ ] Backend shell starts through Uvicorn.
- [ ] Frontend shell starts through Vite.
- [ ] Docker Compose starts backend, frontend, and MySQL.
- [ ] MySQL data persists through container recreation.
- [ ] `/health/live` works without leaking secrets.
- [ ] Approved folder boundaries exist.
- [ ] No real credentials are committed.
- [ ] Backend startup and frontend build checks pass.
- [ ] Story-specific setup instructions are documented.

### Story 1.2: Configure Environment and Application Settings

As a developer,
I want validated environment configuration for backend, frontend, database, authentication, CORS, and routing,
So that each environment starts predictably without hardcoded secrets.

**Acceptance Criteria:**

**Given** the backend starts
**When** required environment variables are loaded
**Then** database URL, API prefix, CORS origins, JWT settings, service timezone, currency, and routing settings are available through typed settings.

**Given** local development is selected
**When** the local environment file is loaded
**Then** the application supports `MYSQL_HOST=localhost`, `MYSQL_PORT=3306`, `MYSQL_USER=root`, `MYSQL_PASSWORD=admin123`, and `MYSQL_DATABASE=ride_booking_db` through environment variables
**And** those values are absent from Python source, JavaScript source, Dockerfiles, and committed configuration.

**Given** production deployment is selected
**When** the production environment is loaded
**Then** the application supports a separate least-privileged database user such as `ride_app`
**And** its username and password are supplied only through the production environment or secret manager.

**Given** a required secret or database setting is missing
**When** the backend starts outside an explicitly documented test mode
**Then** startup fails with a clear configuration error
**And** no secret value is included in the error output.

**Given** the frontend starts
**When** `VITE_API_BASE_URL` is loaded
**Then** Axios uses that URL as its only API base URL
**And** no backend secret is exposed in the frontend bundle.

**Given** an allowed frontend origin is configured
**When** the browser sends a credentialed API request
**Then** FastAPI CORS permits only the configured origin
**And** wildcard origins are rejected when credentials are enabled.

**Given** the application is running
**When** configuration values are inspected through logs or health responses
**Then** passwords, JWT secrets, routing API keys, and token values are redacted or omitted.

**Technical Notes:**

- Backend: `app/core/config.py`, settings validation, CORS middleware.
- Frontend: `src/api/client.js`, environment loader.
- Add `.env.example` files only; keep real `.env` files ignored.
- Local development may use the configured root credentials for compatibility with the project environment; production must use a separate least-privileged user such as `ride_app`.
- Preserve AD-13 and the environment configuration contract.

**Dependencies:**

- S1.1 - Initialize the Runnable Project Foundation

**Definition of Done:**

- [ ] Typed backend settings are implemented.
- [ ] Local root credentials are environment-driven and supported without source hardcoding.
- [ ] Production least-privilege database configuration is supported.
- [ ] Required configuration validation is tested.
- [ ] Frontend API base URL is environment-driven.
- [ ] CORS allowlist is configured and tested.
- [ ] Secret values are excluded from logs and responses.
- [ ] `.env.example` files contain placeholders only.
- [ ] Configuration tests pass.

### Story 1.3: Persist Identity and Session Data

As a developer,
I want durable user and refresh-session persistence with migrations,
So that authentication and role authorization have a reliable database foundation.

**Acceptance Criteria:**

**Given** the database is available
**When** the initial migration runs
**Then** it creates the `users` and `refresh_tokens` tables with UUID primary keys, UTC timestamps, required fields, and the approved indexes.

**Given** a user record is created
**When** username or email duplicates an existing record
**Then** the database rejects the duplicate with a controlled conflict
**And** no partial user record remains.

**Given** a user has a role
**When** the role is persisted
**Then** it is limited to `customer`, `driver`, or `admin`
**And** clients cannot assign or modify roles through profile fields.

**Given** a refresh token is persisted
**When** it is stored
**Then** only its hash, token family, expiry, rotation, and revocation metadata are stored
**And** the raw token is never persisted.

**Given** a user is blocked or inactive
**When** authentication checks the user
**Then** the account is not eligible for a new authenticated session
**And** historical records are preserved.

**Given** the database is unavailable or migrations are incompatible
**When** `/health/ready` is requested
**Then** readiness fails with a non-success response
**And** `/health/live` remains limited to process liveness.

**Technical Notes:**

- Backend: `app/models/user.py`, `app/models/refresh_token.py`, `app/database/`, `migrations/`.
- Use SQLAlchemy models and Alembic migrations.
- Use UUID-compatible storage consistent with the architecture.
- Add unique indexes for `username`, `email`, and refresh-token hash.
- Do not create Ride, Driver, or Vehicle tables in this story.
- Preserve AD-6, AD-8, AD-11, AD-13, and the database foreign-key policy.

**Dependencies:**

- S1.1 - Initialize the Runnable Project Foundation
- S1.2 - Configure Environment and Application Settings

**Definition of Done:**

- [ ] `users` migration is created and tested.
- [ ] `refresh_tokens` migration is created and tested.
- [ ] Role and active-state constraints are enforced.
- [ ] Username/email uniqueness is enforced.
- [ ] Refresh-token hashes and rotation metadata are persisted safely.
- [ ] `/health/ready` checks database readiness.
- [ ] `/health/live` remains dependency-independent.
- [ ] Migration upgrade and rollback/recovery behavior is documented.
- [ ] Database model and migration tests pass.

### Story 1.4: Register a Customer Securely

As a visitor,
I want to create a Customer account,
So that I can access RideNow booking features.

**Acceptance Criteria:**

**Given** a visitor submits full name, username, email, phone, password, and confirmation password
**When** the registration request is valid
**Then** the API creates an active Customer account
**And** returns a safe user summary without password or token fields.

**Given** a required field is missing or malformed
**When** registration is submitted
**Then** the API returns `422 VALIDATION_ERROR` with field-level details
**And** no user record is created.

**Given** password and confirmation password differ
**When** registration is submitted
**Then** the API rejects the request
**And** does not reveal or store either password.

**Given** the username or email already exists
**When** registration is submitted
**Then** the API returns a controlled conflict response
**And** does not create a duplicate or partial record.

**Given** a password is accepted
**When** it is persisted
**Then** only an Argon2id-derived hash is stored
**And** the plaintext password is absent from logs, responses, and database records.

**Given** a visitor attempts to include a role or administrative field
**When** registration is submitted
**Then** the API ignores or rejects unsupported fields
**And** the created account remains a Customer.

**Given** registration is a state-changing request
**When** it is sent from the browser
**Then** the request follows the configured CSRF and CORS policy.

**Given** registration fails unexpectedly
**When** the server handles the failure
**Then** the transaction rolls back
**And** the response uses a stable error code without exposing internals.

**Technical Notes:**

- Backend: `app/routers/auth.py`, `app/services/auth_service.py`, `app/core/security.py`, `app/schemas/auth.py`.
- Use `POST /api/v1/auth/register`.
- Use the `users` model and repository from S1.3.
- Use Argon2id through a maintained password library.
- Return the canonical `{ "data": user_summary }` envelope.
- Preserve AD-1, AD-6, AD-12, AD-13, and FR1.

**Dependencies:**

- S1.1 - Initialize the Runnable Project Foundation
- S1.2 - Configure Environment and Application Settings
- S1.3 - Persist Identity and Session Data

**Definition of Done:**

- [ ] Registration request and response schemas exist.
- [ ] Required fields and email validation are implemented.
- [ ] Password confirmation validation is implemented.
- [ ] Argon2id password hashing is implemented.
- [ ] Duplicate username/email conflicts are handled.
- [ ] Role escalation is prevented.
- [ ] Registration transaction rollback is tested.
- [ ] Sensitive values are excluded from logs and responses.

### Story 1.5: Authenticate Users with Secure Sessions

As a registered RideNow user,
I want to log in and securely maintain or end my session,
So that I can access my authorized role experience without exposing credentials or tokens.

**Acceptance Criteria:**

**Given** an active user submits a valid username or email and password
**When** the login request succeeds
**Then** the API returns the safe current-user summary
**And** sets the short-lived `ride_access` HttpOnly, Secure, SameSite=Lax cookie
**And** sets the rotated `ride_refresh` HttpOnly, Secure, SameSite=Lax cookie
**And** issues or refreshes the non-HttpOnly `ride_csrf` cookie.

**Given** the identifier or password is invalid
**When** login is submitted
**Then** the API returns a generic authentication error
**And** does not reveal whether the identifier exists
**And** does not set an authenticated session.

**Given** a user is inactive or blocked
**When** login is attempted
**Then** authentication is rejected
**And** no active session is created.

**Given** a state-changing authenticated request is sent
**When** the `X-CSRF-Token` header is absent or does not match `ride_csrf`
**Then** the API rejects the request
**And** does not mutate application state.

**Given** a valid refresh cookie is submitted
**When** `POST /api/v1/auth/refresh` is called
**Then** the existing refresh token is rotated
**And** the previous token is marked rotated
**And** a new access and refresh cookie pair is issued.

**Given** a refresh token is expired, revoked, or reused
**When** refresh is attempted
**Then** the API rejects the session
**And** revokes the entire refresh-token family
**And** clears the authentication cookies.

**Given** an authenticated user logs out
**When** `POST /api/v1/auth/logout` is called with a valid CSRF token
**Then** the refresh-token family is revoked
**And** `ride_access`, `ride_refresh`, and `ride_csrf` cookies are cleared
**And** the API returns 204 with no response body.

**Given** login, refresh, or logout fails
**When** the server writes logs
**Then** passwords, raw tokens, cookie values, and secrets are excluded.

**Technical Notes:**

- Backend: `app/routers/auth.py`, `app/services/auth_service.py`, `app/core/security.py`, `app/dependencies/auth.py`.
- Endpoints: `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, and `POST /api/v1/auth/logout`.
- Use the `users` and `refresh_tokens` persistence from S1.3.
- Implement refresh-token family rotation and reuse detection.
- Use generic authentication errors and rate-limiting hooks.
- Frontend `AuthContext` and Axios interceptor are implemented in S1.8.
- Preserve AD-6, AD-12, AD-13, AD-14, and the cookie/CSRF architecture contract.

**Dependencies:**

- S1.1 - Initialize the Runnable Project Foundation
- S1.2 - Configure Environment and Application Settings
- S1.3 - Persist Identity and Session Data
- S1.4 - Register a Customer Securely

**Definition of Done:**

- [ ] Login accepts username or email.
- [ ] Invalid credentials return a generic error.
- [ ] Inactive/blocked users cannot authenticate.
- [ ] Access, refresh, and CSRF cookies use the approved names and flags.
- [ ] Refresh rotation and family revocation are implemented.
- [ ] Refresh-token reuse detection is tested.
- [ ] Logout revokes the refresh-token family and clears cookies.
- [ ] CSRF validation protects state-changing requests.
- [ ] Authentication rate-limiting integration points exist.
- [ ] Authentication tests cover success, failure, expiry, revocation, reuse, CSRF, and logout.
- [ ] Sensitive authentication values are absent from logs and responses.

### Story 1.6: Enforce Current User and Role Authorization

As a RideNow service,
I want reusable authentication and role dependencies,
So that every protected endpoint consistently identifies the current user and rejects unauthorized roles.

**Acceptance Criteria:**

**Given** a request contains a valid unexpired access session
**When** `get_current_user()` runs
**Then** it validates the session and loads the active user
**And** returns only the safe authenticated user context.

**Given** the access session is missing, expired, malformed, or revoked
**When** a protected endpoint is requested
**Then** the API returns `401 AUTHENTICATION_REQUIRED`
**And** no protected service logic executes.

**Given** the current user is inactive or blocked
**When** a protected endpoint is requested
**Then** the request is rejected
**And** no protected mutation occurs.

**Given** an endpoint requires a role
**When** `require_role(customer)`, `require_role(driver)`, or `require_role(admin)` evaluates the user
**Then** the request proceeds only for an exact allowed role
**And** disallowed roles receive `403 FORBIDDEN`.

**Given** a user has an unknown or missing role
**When** role authorization runs
**Then** access is denied by default
**And** the event is logged with a correlation ID without exposing session data.

**Given** an authenticated user requests `GET /api/v1/auth/me`
**When** the request is valid
**Then** the API returns the canonical current-user summary
**And** excludes password hashes, refresh-token metadata, and internal security fields.

**Given** a client attempts to submit a role through profile or authentication input
**When** the request is validated
**Then** the role is ignored or rejected
**And** only an authorized administrative operation can change role-related data.

**Given** a protected route declares a role dependency
**When** its endpoint tests run
**Then** anonymous, wrong-role, inactive, blocked, and valid-role cases are all covered.

**Technical Notes:**

- Backend: `app/dependencies/auth.py`, `app/core/security.py`, `app/routers/auth.py`, `app/schemas/user.py`.
- Implement `get_current_user()` and `require_role()`.
- Add `GET /api/v1/auth/me`.
- Use cookie-backed access sessions established by S1.5.
- Keep resource ownership and Driver assignment checks in domain services, not only dependencies.
- Preserve AD-5, AD-6, AD-12, and AD-14.

**Dependencies:**

- S1.3 - Persist Identity and Session Data
- S1.5 - Authenticate Users with Secure Sessions

**Definition of Done:**

- [ ] `get_current_user()` is implemented and reusable.
- [ ] `require_role()` supports Customer, Driver, and Admin roles.
- [ ] Missing, invalid, expired, and revoked sessions return 401.
- [ ] Wrong roles return 403.
- [ ] Inactive and blocked users are rejected.
- [ ] `GET /api/v1/auth/me` returns a safe user summary.
- [ ] Role escalation through request payloads is prevented.
- [ ] Authorization tests cover all roles and failure modes.
- [ ] Correlation IDs are included in relevant logs/errors.
- [ ] No sensitive authentication data is exposed.

### Story 1.7: Manage Profile and Password

As an authenticated RideNow user,
I want to view and update my profile and password,
So that my account information remains accurate and secure.

**Acceptance Criteria:**

**Given** an authenticated user requests `GET /api/v1/users/me`
**When** the request is authorized
**Then** the API returns a safe profile summary without password hashes or tokens.

**Given** valid full name or phone changes are submitted
**When** `PATCH /api/v1/users/me` succeeds
**Then** only the current user's profile is updated and returned in the canonical envelope.

**Given** the current password is incorrect
**When** `POST /api/v1/users/me/change-password` is called
**Then** the API rejects the request and leaves the password unchanged.

**Given** the current password and new password are valid
**When** the password change succeeds
**Then** the new password is stored as an Argon2id hash and all refresh-token sessions for the user are revoked.

**Given** a client submits role, active state, username, email, or security fields
**When** the profile request is validated
**Then** protected fields are rejected or ignored and no privilege changes occur.

**Technical Notes:** `app/routers/users.py`, `app/services/user_service.py`, `app/schemas/user.py`; use `GET/PATCH /api/v1/users/me` and `POST /api/v1/users/me/change-password`; enforce CSRF and current-user ownership.

**Dependencies:** S1.6.

**Definition of Done:**
- [ ] Profile read/update and password-change endpoints exist.
- [ ] Validation, ownership, CSRF, and session revocation are tested.
- [ ] Protected fields and sensitive values are excluded.

### Story 1.8: Establish Frontend Authentication State and Protected Routes

As a frontend user,
I want the application to restore my session and route me to my role workspace,
So that authentication feels consistent across page loads.

**Acceptance Criteria:**

**Given** the frontend loads with a valid session
**When** AuthContext calls `/auth/me`
**Then** it exposes the safe user and authentication state to the application.

**Given** an API request receives one 401
**When** Axios calls refresh
**Then** it retries the original request once and does not create a refresh loop.

**Given** refresh fails
**When** the interceptor handles the response
**Then** AuthContext clears the user, preserves safe return location, and routes to Login.

**Given** a user navigates to a protected route without authentication or with the wrong role
**When** routing resolves
**Then** the user is redirected to Login or the correct role surface without protected content flashing.

**Given** a user logs out
**When** the logout action completes
**Then** client auth state and protected cached data are cleared.

**Technical Notes:** `frontend/src/features/auth/`, `src/context/AuthContext.jsx`, `src/api/client.js`, `src/routes/ProtectedRoute.jsx`, `src/routes/RoleRoute.jsx`; send credentials and CSRF headers per architecture.

**Dependencies:** S1.5, S1.6, S1.7.

**Definition of Done:**
- [ ] AuthContext exposes loading/authenticated/user states.
- [ ] Axios handles credentials, CSRF, one refresh retry, and logout.
- [ ] Protected and role routes are tested.
- [ ] Session-expired UI state is accessible and recoverable.

## Epic 2: Request a Ride with a Clear Estimate

An authenticated Customer can enter a route, choose a Vehicle type, receive a server-bound estimate, and create one Pending Ride.

### Story 2.1: Persist Vehicle Types and Pricing

As an Admin,
I want Vehicle types and versioned pricing persisted,
So that estimates use configurable values and historical Rides remain reproducible.

**Acceptance Criteria:**

**Given** the migration runs
**When** seed data is applied
**Then** Bike, Auto, Mini, Sedan, and SUV exist with active status, currency, base fare, per-km rate, and pricing version.

**Given** a pricing record is referenced by an estimate or Ride
**When** a new price is introduced
**Then** the old record remains available for historical snapshots and the new version is used only for later estimates.

**Given** an inactive Vehicle type is requested
**When** an estimate is submitted
**Then** the API returns a validation/conflict error and does not calculate a fare.

**Technical Notes:** `vehicle_types` model/migration, `VehiclePricingRepository`, Decimal values, seed migration; no pricing in frontend constants.

**Dependencies:** S1.3.

**Definition of Done:**
- [ ] Vehicle migration and seed data exist.
- [ ] Pricing version and Decimal constraints are tested.
- [ ] Active/inactive filtering is enforced.

### Story 2.2: Add Routing Provider Port and Mock Adapter

As a Customer,
I want route distance and duration calculated consistently,
So that my fare estimate is based on a real route or gives a clear recovery path.

**Acceptance Criteria:**

**Given** normalized Pickup location and Destination are valid and in the Service area
**When** the RoutingPort is called
**Then** it returns distance and duration through a provider adapter.

**Given** the provider times out, exceeds quota, or returns an invalid route
**When** the estimate service handles the failure
**Then** it returns a typed retryable error and never fabricates a fare.

**Given** automated tests run without external credentials
**When** the mock adapter is selected
**Then** deterministic routes can be returned for success and failure cases.

**Technical Notes:** `app/domain/routing.py`, `app/integrations/routing/`, timeout/retry/circuit settings; keep provider-specific SDK code outside services.

**Dependencies:** S1.2, S1.3.

**Definition of Done:**
- [ ] RoutingPort and mock adapter exist.
- [ ] Provider failure mapping and timeout tests pass.
- [ ] No provider key is required for unit tests.

### Story 2.3: Calculate and Persist Server-Bound Estimates

As a Customer,
I want to see distance, duration, and Estimated fare before booking,
So that I can make an informed vehicle choice.

**Acceptance Criteria:**

**Given** an authenticated Customer submits valid route coordinates and Vehicle type
**When** `POST /api/v1/rides/estimate` succeeds
**Then** the API creates an expiring `ride_estimates` record and returns `estimate_id`, route values, pricing version, currency, distance, duration, fare, and expiry.

**Given** route input is missing, invalid, out of area, or unsupported
**When** the estimate is requested
**Then** the API returns field or route errors without creating a usable estimate.

**Given** fare calculation runs
**When** `base_fare + distance_km * price_per_km` is calculated
**Then** Decimal rounding occurs at the defined boundary and no float is persisted.

**Given** an estimate is expired, consumed, or belongs to another Customer
**When** it is used for booking
**Then** the service rejects it with the appropriate stable conflict/authorization code.

**Technical Notes:** `EstimateService`, `FarePolicy`, `ride_estimates` repository, `POST /api/v1/rides/estimate`; preserve AD-7, AD-8, AD-9, AD-16.

**Dependencies:** S2.1, S2.2, S1.6.

**Definition of Done:**
- [ ] Estimate endpoint and schemas exist.
- [ ] Estimate persistence, expiry, ownership, and Decimal fare tests pass.
- [ ] Provider errors map to stable API errors.

### Story 2.4: Create a Pending Ride from an Estimate

As a Customer,
I want to confirm a valid estimate,
So that my ride request is created once with trustworthy route and fare data.

**Acceptance Criteria:**

**Given** an authenticated Customer submits an unexpired estimate ID and Pickup time
**When** `POST /api/v1/rides` succeeds with `Idempotency-Key`
**Then** one Ride is created as `pending`, the estimate is consumed, and the response includes booking code and status.

**Given** the same idempotency key and request hash is replayed
**When** the booking request repeats
**Then** the original response is returned without a second Ride.

**Given** the estimate is expired, consumed, mismatched, or owned by another Customer
**When** booking is attempted
**Then** the API returns the documented conflict/authorization error and creates no Ride.

**Given** concurrent booking requests target one estimate
**When** both transactions execute
**Then** at most one commits and all records remain consistent.

**Technical Notes:** `RideService`, `RideTransitionService`, `rides` and `idempotency_records`; `POST /api/v1/rides`; create status and audit events in one transaction.

**Dependencies:** S2.3.

**Definition of Done:**
- [ ] Ride creation uses server estimate snapshot fields.
- [ ] Idempotency, expiry, ownership, and concurrency are tested.
- [ ] Pending status, audit event, and booking code are persisted atomically.

### Story 2.5: Build the Customer Booking Flow

As a Customer,
I want a clear Route, Vehicle, and Review flow,
So that I can book confidently on desktop or mobile.

**Acceptance Criteria:**

**Given** the Customer opens Book Ride
**When** the page renders
**Then** it shows the three-step Route -> Vehicle -> Review flow and a disabled CTA until required values are valid.

**Given** the Customer enters locations
**When** suggestions are returned
**Then** they are keyboard navigable, announce selection, preserve input on failure, and show service-area errors inline.

**Given** an estimate is returned
**When** Vehicle cards render
**Then** each available Vehicle type shows fare/capacity and selected radio semantics.

**Given** the Customer confirms
**When** the booking request is pending
**Then** the CTA retains its dimensions and shows loading; on success the UI shows booking ID, Pending status, and My Rides action.

**Technical Notes:** `features/booking/`, `LocationSearch`, `VehicleCard`, `EstimateSummary`, `BookingStepper`; use DESIGN.md tokens and EXPERIENCE.md states.

**Dependencies:** S2.3, S2.4, S1.8.

**Definition of Done:**
- [ ] Route, Vehicle, Review, loading, error, and success states exist.
- [ ] Mobile stacked and desktop sticky-summary layouts work.
- [ ] Keyboard, focus, live-region, and no-duplicate-submit behavior is tested.

## Epic 3: Follow and Manage Your Rides

Customers can inspect their own Rides, follow status, and cancel before start.

### Story 3.1: List and View Customer Rides

As a Customer,
I want to view upcoming and historical Rides,
So that I can find booking details and outcomes.

**Acceptance Criteria:**

**Given** an authenticated Customer requests `/api/v1/rides`
**When** the list is loaded
**Then** only that Customer's Rides are returned with cursor pagination and safe Driver projections.

**Given** a Customer requests a Ride detail they own
**When** `GET /api/v1/rides/:ride_id` succeeds
**Then** the response includes route, Vehicle type, fare, timestamps, status, and assigned Driver when available.

**Given** a Customer requests another Customer's Ride
**When** authorization runs
**Then** the API does not disclose the resource and returns the configured not-found/forbidden response.

**Technical Notes:** customer-scoped repository queries, `GET /api/v1/rides`, `GET /api/v1/rides/:ride_id`, role-specific Pydantic projections.

**Dependencies:** S2.4, S1.6.

**Definition of Done:**
- [ ] List/detail APIs and cursor pagination exist.
- [ ] Ownership and projection tests pass.
- [ ] Empty and filtered list responses use canonical envelopes.

### Story 3.2: Cancel an Eligible Customer Ride

As a Customer,
I want to cancel a ride before it starts,
So that I can change plans without altering an active or completed ride.

**Acceptance Criteria:**

**Given** the Customer owns a `pending` or `driver_assigned` Ride
**When** `POST /api/v1/rides/:ride_id/cancel` includes a valid CSRF token and idempotency key
**Then** the Ride becomes `cancelled`, stores reason/timestamp, and appends status/audit events.

**Given** the Ride is `started`, `completed`, or already `cancelled`
**When** cancellation is requested
**Then** the API returns `RIDE_INVALID_TRANSITION` and does not mutate the Ride.

**Given** status changes between display and confirmation
**When** cancellation commits
**Then** concurrency protection returns the current safe state without partial mutation.

**Technical Notes:** `RideTransitionService`, cancellation endpoint, idempotency/audit repositories; customer ownership remains server-side.

**Dependencies:** S3.1, S1.6.

**Definition of Done:**
- [ ] Eligible and ineligible transitions are tested.
- [ ] Idempotency, CSRF, ownership, audit, and concurrency are tested.
- [ ] Cancellation reason and timestamps are visible in detail response.

### Story 3.3: Build Customer Dashboard and Ride History UX

As a Customer,
I want upcoming, completed, and cancelled Rides organized clearly,
So that I can understand what needs my attention.

**Acceptance Criteria:**

**Given** the Customer opens the dashboard
**When** data loads
**Then** one upcoming Ride, quick booking, and recent Rides receive priority.

**Given** the Customer filters history
**When** a filter is selected
**Then** route-first Ride cards show status, fare, date, Vehicle type, and Driver when assigned.

**Given** no Rides or no filtered results exist
**When** the list renders
**Then** the empty state explains the condition and offers Book Ride or clear-filters action.

**Given** a Ride is opened
**When** its timeline renders
**Then** current and completed statuses are visible, future statuses are quiet, and cancellation is offered only when allowed.

**Technical Notes:** `pages/CustomerDashboard.jsx`, `pages/MyRides.jsx`, `RideCard`, `StatusTimeline`; apply UX-DR10, UX-DR13, UX-DR15.

**Dependencies:** S3.1, S3.2, S1.8.

**Definition of Done:**
- [ ] Dashboard, filters, cards, timeline, and empty states exist.
- [ ] Desktop/tablet/mobile layouts match the UX contract.
- [ ] Status labels never rely on color alone.

## Epic 4: Let Verified Drivers Operate Rides Safely

Verified Drivers can control availability and operate eligible Rides without crossing ownership boundaries.

### Story 4.1: Persist Driver Profiles and Approval State

As an Admin,
I want Driver profiles and verification state persisted,
So that only eligible Drivers can operate Rides.

**Acceptance Criteria:**

**Given** the Driver migration runs
**When** it is applied
**Then** `drivers` stores user link, vehicle type, vehicle/license identifiers, verification, availability, and timestamps with approved constraints.

**Given** a Driver profile is linked to a user
**When** a second profile uses the same user, vehicle number, or license number
**Then** the database rejects the duplicate without partial persistence.

**Given** a Driver is unverified or blocked
**When** availability or Ride actions are requested
**Then** the service denies the action.

**Technical Notes:** `Driver` model/migration, `vehicle_type_id` FK, repositories, role-safe schemas; preserve AD-4 and foreign-key policy.

**Dependencies:** S2.1, S1.3.

**Definition of Done:**
- [ ] Driver migration/model and constraints exist.
- [ ] Verification/availability eligibility tests pass.
- [ ] No Driver credentials or license data leak into Customer projections.

### Story 4.2: Allow Drivers to Manage Availability

As a verified Driver,
I want to turn availability on or off,
So that the system knows whether I can receive Ride requests.

**Acceptance Criteria:**

**Given** a verified active Driver requests availability on
**When** `PATCH /api/v1/drivers/me/availability` succeeds
**Then** availability is persisted and the response returns the new state.

**Given** an unverified, blocked, or inactive user requests availability on
**When** the endpoint is called
**Then** it returns `403 FORBIDDEN` and leaves availability off.

**Given** a Driver has an active Started Ride
**When** availability is changed
**Then** policy prevents an inconsistent state and returns a clear conflict if needed.

**Technical Notes:** Driver service, endpoint, CSRF/idempotency, server-side eligibility; no frontend-only toggle truth.

**Dependencies:** S4.1, S1.6.

**Definition of Done:**
- [ ] Availability endpoint and schema exist.
- [ ] Eligibility, active-ride, CSRF, and idempotency tests pass.

### Story 4.3: Show Eligible Ride Requests to Drivers

As a verified available Driver,
I want to see eligible Pending Rides,
So that I can choose a request I can fulfill.

**Acceptance Criteria:**

**Given** a Driver is verified, active, and available
**When** `/api/v1/drivers/me/rides/available` is requested
**Then** only Pending, compatible, in-policy Rides are returned with route, requested time, Vehicle type, and Estimated fare.

**Given** a Driver is unavailable, blocked, unverified, or inactive
**When** the list is requested
**Then** no eligible request data is returned.

**Given** a Customer or unrelated Driver requests the endpoint
**When** authorization runs
**Then** access is denied without exposing request data.

**Technical Notes:** eligibility repository query, role-specific Driver projection, cursor pagination; `GET /api/v1/drivers/me/rides/available`.

**Dependencies:** S4.1, S4.2, S2.4, S1.6.

**Definition of Done:**
- [ ] Eligible query and projection exist.
- [ ] Role, status, vehicle, availability, and pagination tests pass.

### Story 4.4: Accept or Reject a Ride Atomically

As a verified available Driver,
I want to accept or reject a request,
So that exactly one eligible Driver can claim a Ride.

**Acceptance Criteria:**

**Given** two eligible Drivers accept the same Pending Ride concurrently
**When** both commands execute
**Then** exactly one transitions the Ride to `driver_assigned`
**And** the other receives `RIDE_ALREADY_ASSIGNED` with no partial mutation.

**Given** the assigned Driver rejects an available request
**When** `POST /api/v1/drivers/me/rides/:ride_id/reject` succeeds
**Then** the Ride remains Pending, records the rejection action/audit data, and is not assigned to that Driver.

**Given** an unrelated or ineligible Driver submits accept/reject
**When** authorization runs
**Then** the action is rejected and the Ride remains unchanged.

**Technical Notes:** `RideTransitionService`, row lock/version check, `accept` and `reject` endpoints, idempotency and audit records; `accepted` is not persisted as a status.

**Dependencies:** S4.2, S4.3, S2.4.

**Definition of Done:**
- [ ] Accept/reject endpoints and service commands exist.
- [ ] Concurrent acceptance, replay, ownership, eligibility, and audit tests pass.

### Story 4.5: Release an Assigned Ride Before Start

As an assigned Driver,
I want to release a Ride before it starts,
So that the request can return to the queue when I cannot fulfill it.

**Acceptance Criteria:**

**Given** the current Driver owns a Driver Assigned Ride that has not started
**When** release is confirmed
**Then** `driver_id` is cleared, the Ride returns to Pending, and release audit data is appended atomically.

**Given** the Ride is Started, Completed, Cancelled, or assigned to another Driver
**When** release is requested
**Then** the API returns a conflict/authorization error and does not change the Ride.

**Technical Notes:** `POST /api/v1/drivers/me/rides/:ride_id/release`; preserve status event and availability policy; use idempotency.

**Dependencies:** S4.4.

**Definition of Done:**
- [ ] Release command and endpoint exist.
- [ ] Driver ownership, state, clearing assignment, requeue, and replay tests pass.

### Story 4.6: Start and Complete an Assigned Ride

As an assigned Driver,
I want to start and complete my Ride,
So that the Customer receives a truthful lifecycle outcome.

**Acceptance Criteria:**

**Given** the assigned verified Driver has a Driver Assigned Ride
**When** start succeeds
**Then** the Ride transitions to Started with timestamp and status/audit events.

**Given** the assigned verified Driver has a Started Ride
**When** complete succeeds
**Then** the Ride transitions to Completed, records completion time and Final fare when applicable, and updates Driver history/earnings.

**Given** another Driver, Customer, or Admin attempts Driver start/complete actions
**When** the request is processed
**Then** the action is denied or routed to its own allowed command and the Ride is unchanged.

**Given** a Ride is Pending, Completed, or Cancelled
**When** start or complete is requested
**Then** `RIDE_INVALID_TRANSITION` is returned and no status mutation occurs.

**Technical Notes:** `RideTransitionService`, `/start`, `/complete`, Decimal final fare policy, status/audit events, idempotency and concurrency.

**Dependencies:** S4.4, S4.5.

**Definition of Done:**
- [ ] Start/complete endpoints and valid transition policies exist.
- [ ] Ownership, invalid transition, concurrency, final fare, and audit tests pass.

## Epic 5: Give Admins Operational Control

Admins can manage identity eligibility, Rides, assignments, and operational reporting.

### Story 5.1: List and Search Users as an Admin

As an Admin,
I want to search and inspect users,
So that I can manage account eligibility without exposing credentials.

**Acceptance Criteria:**

**Given** an Admin requests `/api/v1/admin/users`
**When** search, filter, and cursor parameters are valid
**Then** matching safe user summaries are returned with bounded pagination.

**Given** a Customer or Driver requests the endpoint
**When** authorization runs
**Then** the API returns `403 FORBIDDEN`.

**Given** search results are returned
**When** the response is serialized
**Then** password hashes, tokens, and unnecessary sensitive fields are excluded.

**Technical Notes:** Admin router/service, role-specific projection, indexed username/email/name search, audit reads if applicable.

**Dependencies:** S1.6, S1.7.

**Definition of Done:**
- [ ] Search/list endpoint and pagination exist.
- [ ] Admin-only and field-redaction tests pass.

### Story 5.2: Activate, Block, and Unblock Users

As an Admin,
I want to change a user's active state,
So that compromised or disallowed accounts cannot authenticate or mutate data.

**Acceptance Criteria:**

**Given** an Admin submits a valid block or unblock command with reason and idempotency key
**When** it succeeds
**Then** the user state changes, active refresh families are revoked when blocking, and an audit event records actor, target, action, reason, and timestamp.

**Given** a non-Admin submits the command
**When** authorization runs
**Then** the API rejects it without mutation.

**Given** a blocked user's existing access session is used
**When** a protected endpoint is requested
**Then** the user is rejected even if the token has not expired.

**Technical Notes:** `/api/v1/admin/users/:user_id/block`, `/unblock`, `/activate`; append-only audit; preserve historical Rides.

**Dependencies:** S5.1, S1.5, S1.6.

**Definition of Done:**
- [ ] State commands, revocation, idempotency, audit, and authorization tests pass.
- [ ] Historical records remain intact.

### Story 5.3: Approve and Block Driver Profiles

As an Admin,
I want to approve or block Driver profiles,
So that only eligible Drivers can accept and operate Rides.

**Acceptance Criteria:**

**Given** an Admin reviews a complete Driver profile
**When** approval succeeds
**Then** the Driver becomes verified and the action is audited.

**Given** a Driver is blocked
**When** the block succeeds
**Then** availability is disabled, active sessions/actions are restricted according to policy, and audit data is recorded.

**Given** a non-Admin attempts approval/blocking
**When** the request is processed
**Then** it returns 403 without mutation.

**Technical Notes:** `/api/v1/admin/drivers`, approve/block endpoints, Driver service, audit/idempotency.

**Dependencies:** S4.1, S5.1, S1.6.

**Definition of Done:**
- [ ] Driver management endpoints exist.
- [ ] Eligibility side effects and audit/security tests pass.

### Story 5.4: List, Filter, Assign, and Cancel Rides as an Admin

As an Admin,
I want to inspect and intervene in the Ride queue,
So that operational exceptions can be resolved safely.

**Acceptance Criteria:**

**Given** an Admin filters `/api/v1/admin/rides`
**When** status, date, Customer, or Driver filters are valid
**Then** cursor-paginated safe Ride projections are returned.

**Given** an Admin assigns an eligible Driver to a Pending Ride
**When** the assignment command succeeds
**Then** the Ride transitions to Driver Assigned atomically and audit data records the action.

**Given** the Driver is blocked, unverified, unavailable, incompatible, or the Ride is not Pending
**When** assignment is attempted
**Then** the API returns a stable conflict and leaves the Ride unchanged.

**Given** an Admin cancels a non-terminal Ride under policy
**When** cancellation succeeds
**Then** the status becomes Cancelled with reason/timestamp and all role views receive the persisted result.

**Technical Notes:** Admin Ride router/service, `RideTransitionService`, admin projections, assign/cancel endpoints, idempotency/concurrency.

**Dependencies:** S3.1, S4.3, S4.6, S1.6.

**Definition of Done:**
- [ ] Admin Ride list/filter/detail/assign/cancel endpoints exist.
- [ ] Eligibility, lifecycle, concurrency, authorization, audit, and pagination tests pass.

### Story 5.5: Provide Admin Dashboard Statistics

As an Admin,
I want trustworthy operational counts and recorded revenue,
So that I can understand RideNow activity.

**Acceptance Criteria:**

**Given** an Admin requests `/api/v1/admin/dashboard`
**When** the request succeeds
**Then** it returns total users, verified Drivers, total Rides, Pending Rides, Completed Rides, recorded revenue, reporting timestamp, and timezone.

**Given** Estimated fares exist without Final fares or payment settlement
**When** revenue is calculated
**Then** Estimated fares are excluded from recorded revenue.

**Given** a non-Admin requests the dashboard
**When** authorization runs
**Then** access is denied without exposing aggregate data.

**Technical Notes:** aggregate queries/service, Decimal revenue, bounded query time, `/api/v1/admin/dashboard`.

**Dependencies:** S5.4, S4.6.

**Definition of Done:**
- [ ] Dashboard endpoint and response schema exist.
- [ ] Count, revenue, timezone, authorization, and performance tests pass.

## Epic 6: Deliver the Premium Responsive RideNow Experience

The approved UX is implemented as accessible, responsive vertical slices rather than a separate generic dashboard build.

### Story 6.1: Implement RideNow Design Tokens and Shared UI Primitives

As a frontend developer,
I want the approved visual tokens and primitives available,
So that every surface has consistent premium styling.

**Acceptance Criteria:**

**Given** the frontend loads global styles
**When** components render
**Then** DESIGN.md color, typography, spacing, radius, focus, control-size, and elevation tokens are available through shared styles.

**Given** shared Button, Input, Dialog, Toast, Skeleton, EmptyState, and StatusBadge components render
**When** their states change
**Then** default, hover, focus, active, disabled, loading, error, and reduced-motion behavior follows the UX contract.

**Given** a status is displayed
**When** color is unavailable or overridden
**Then** text and icon/shape still communicate the status.

**Technical Notes:** `src/styles/`, `src/components/common/`; Plus Jakarta Sans/DM Sans; no ad hoc page colors.

**Dependencies:** S1.1, S1.8.

**Definition of Done:**
- [ ] Tokens and primitives exist with documented variants.
- [ ] Focus, reduced motion, and status semantics are tested.

### Story 6.2: Build Public Navigation and Home Booking Anchor

As a visitor,
I want to understand RideNow and start booking immediately,
So that the product communicates confidence without delaying my task.

**Acceptance Criteria:**

**Given** a visitor opens Home on desktop, tablet, or mobile
**When** the page renders
**Then** the inverse navbar, clear-movement hero, booking anchor, and next-section hint follow the approved hierarchy.

**Given** a visitor selects Book Ride
**When** navigation activates
**Then** the route is available on desktop and mobile and the active destination is announced.

**Given** supporting sections render
**When** the page is scanned
**Then** how-it-works, vehicle, trust, testimonial, and footer content never displace the primary booking action above the fold.

**Technical Notes:** `PublicNav`, `Home.jsx`, layout routes; use static/non-functional app promotion only.

**Dependencies:** S6.1, S2.5.

**Definition of Done:**
- [ ] Home and navigation render responsively.
- [ ] CTA hierarchy, tokens, focus, and mobile menu behavior are tested.

### Story 6.3: Build Accessible Authentication Screens

As a visitor or user,
I want clear login and registration forms,
So that I can authenticate without confusion or avoidable errors.

**Acceptance Criteria:**

**Given** Login or Register opens
**When** the form renders
**Then** every field has a persistent label, description/error association, password visibility control, and keyboard order.

**Given** validation or API errors occur
**When** the form updates
**Then** field errors and a summary are announced without exposing credential details.

**Given** submission is pending
**When** the user activates the button
**Then** the button is disabled with stable dimensions and a loading label.

**Technical Notes:** `pages/Login.jsx`, `pages/Register.jsx`, shared form primitives, AuthContext; omit Remember me per approved auth contract.

**Dependencies:** S1.4, S1.5, S1.8, S6.1.

**Definition of Done:**
- [ ] Login/Register success, error, loading, and keyboard states exist.
- [ ] Screen-reader and 200% zoom checks pass.

### Story 6.4: Build Customer Ride Surfaces

As a Customer,
I want dashboard, history, detail, timeline, and cancellation surfaces,
So that the same Ride state is understandable everywhere.

**Acceptance Criteria:**

**Given** customer Ride data loads
**When** dashboard/history/detail render
**Then** route-first cards, status labels, fare, timestamps, Vehicle type, Driver summary, and allowed actions appear according to role and state.

**Given** cancellation is allowed
**When** the user opens the dialog and confirms
**Then** the UI sends the command with CSRF/idempotency and reflects server confirmation only.

**Given** loading, empty, permission, network, or stale-state errors occur
**When** the surface handles them
**Then** it preserves safe context, offers recovery, and never implies mutation succeeded prematurely.

**Technical Notes:** `CustomerDashboard`, `MyRides`, `RideDetail`, `RideCard`, `StatusTimeline`; use feature hooks and API projections.

**Dependencies:** S3.1, S3.2, S3.3, S6.1.

**Definition of Done:**
- [ ] All customer Ride states and actions are implemented.
- [ ] Responsive, accessible, and error/retry behavior is tested.

### Story 6.5: Build Driver Workspace

As a Driver,
I want a focused workspace for availability and Ride actions,
So that I can operate without searching through a generic dashboard.

**Acceptance Criteria:**

**Given** a Driver opens the dashboard
**When** data loads
**Then** verification, availability, active Ride, available requests, completed rides, and earnings are prioritized.

**Given** the Driver accepts, rejects, releases, starts, or completes
**When** the action is sent
**Then** the UI uses the documented endpoint, stable loading state, server-confirmed status, and conflict recovery.

**Given** the Driver is unverified/blocked/unavailable
**When** the dashboard renders
**Then** controls are disabled or hidden with an explanatory accessible state.

**Technical Notes:** `pages/DriverDashboard.jsx`, driver feature hooks, request rows, availability toggle; no hover-only mobile actions.

**Dependencies:** S4.2-S4.6, S6.1.

**Definition of Done:**
- [ ] Driver lifecycle actions and states exist.
- [ ] Mobile cards, desktop density, accessibility, and conflict handling are tested.

### Story 6.6: Build Admin Operational Surfaces

As an Admin,
I want a calm, scannable management workspace,
So that I can resolve operational exceptions safely.

**Acceptance Criteria:**

**Given** an Admin opens the dashboard
**When** the page renders
**Then** sidebar/sheet navigation, operational counts, pending queue, and clear next actions appear without decorative metric overload.

**Given** the Admin searches, filters, pages, assigns, blocks, approves, or cancels
**When** an action is invoked
**Then** the table/card view preserves filters, confirms destructive actions, and reflects server/audit confirmation.

**Given** the viewport is mobile
**When** management surfaces render
**Then** rows become labeled searchable cards with no required two-dimensional scrolling.

**Technical Notes:** Admin layout/sidebar, tables, action menus, detail drawers, role routes; apply UX-DR12 and audit visibility.

**Dependencies:** S5.1-S5.5, S6.1.

**Definition of Done:**
- [ ] Overview/users/drivers/rides surfaces exist.
- [ ] Search/filter/action/loading/error/accessibility states are tested.

### Story 6.7: Apply Responsive Accessibility and Cross-Surface QA

As a RideNow user,
I want every role surface to work with keyboard, screen reader, zoom, and reduced motion,
So that the premium experience remains usable across devices and abilities.

**Acceptance Criteria:**

**Given** the application is used at desktop, tablet, and mobile breakpoints
**When** core flows are completed
**Then** layouts follow the approved 1200px/768px breakpoint behavior without overlap or hidden primary actions.

**Given** a keyboard-only or screen-reader user completes auth, booking, cancellation, or status actions
**When** controls and live regions are used
**Then** focus order, labels, dialog trapping, status announcements, and error associations are correct.

**Given** reduced motion and 200% text zoom are enabled
**When** core screens render
**Then** nonessential motion is removed and primary content/CTA remains usable without incoherent overlap.

**Technical Notes:** browser accessibility checks, responsive viewport tests, `prefers-reduced-motion`, semantic roles; use DESIGN/EXPERIENCE as source.

**Dependencies:** S6.2-S6.6.

**Definition of Done:**
- [ ] Responsive checks pass for supported browser/viewports.
- [ ] Keyboard/screen-reader/reduced-motion/zoom checks pass.
- [ ] Accessibility defects are triaged and critical issues fixed.

## Epic 7: Make RideNow Reliable and Ready to Validate

The complete system is testable, observable, secure, and deployable without weakening the architecture.

### Story 7.1: Establish Automated Test and CI Foundations

As a development team,
I want repeatable backend/frontend checks in CI,
So that every story is validated before integration.

**Acceptance Criteria:**

**Given** a pull request changes backend or frontend code
**When** CI runs
**Then** formatting/lint, type or import checks, unit tests, and frontend build checks execute.

**Given** a check fails
**When** CI reports the result
**Then** the failure identifies the command and affected job and prevents a passing status.

**Given** tests need a database
**When** CI starts
**Then** it uses isolated MySQL/test settings and does not use production credentials.

**Technical Notes:** backend pytest, frontend test/build tooling, Docker service or test database, pinned lockfiles.

**Dependencies:** S1.1-S1.3.

**Definition of Done:**
- [ ] CI workflow and local commands are documented.
- [ ] Backend, frontend, and database checks run in isolation.
- [ ] A deliberately failing check is verified to fail CI.

### Story 7.2: Test Ride Lifecycle and Concurrency Invariants

As a product owner,
I want every valid and invalid Ride transition tested,
So that Customer, Driver, and Admin actions cannot corrupt lifecycle state.

**Acceptance Criteria:**

**Given** each valid transition is requested by its allowed actor
**When** the command executes
**Then** the expected status, timestamps, status event, and audit event are committed atomically.

**Given** an invalid actor or transition requests a mutation
**When** the service runs
**Then** it returns the stable conflict/authorization code and leaves the Ride unchanged.

**Given** two Drivers accept one Pending Ride concurrently
**When** both transactions execute
**Then** exactly one succeeds and no duplicate assignment exists.

**Given** commands are replayed with the same or conflicting idempotency key
**When** they execute
**Then** the stored response is returned or `IDEMPOTENCY_KEY_REUSED` is returned without duplicate mutation.

**Technical Notes:** domain unit tests, SQL integration tests, transaction isolation, row locking/version checks.

**Dependencies:** S2.4, S3.2, S4.4-S4.6, S5.4.

**Definition of Done:**
- [ ] Valid/invalid matrix and concurrent acceptance tests pass.
- [ ] Idempotency replay/conflict tests pass.
- [ ] Audit/status event atomicity is verified.

### Story 7.3: Test Authorization, Ownership, and Session Security

As a security-conscious product owner,
I want an authorization matrix enforced by automated tests,
So that role and ownership boundaries cannot regress.

**Acceptance Criteria:**

**Given** anonymous, Customer, Driver, Admin, inactive, and blocked actors call protected endpoints
**When** the matrix runs
**Then** each endpoint returns the documented 401/403/404 or success outcome.

**Given** a Customer requests another Customer's Ride or a Driver requests another Driver's action
**When** ownership checks run
**Then** data and mutation are denied without enumeration leakage.

**Given** cookies lack valid CSRF, refresh tokens are reused, or credentials are invalid
**When** security tests run
**Then** mutation is denied, refresh families are revoked as specified, and sensitive values are absent from responses/logs.

**Technical Notes:** API integration tests, session fixtures, role matrix, redacted log assertions, rate-limit test hooks.

**Dependencies:** S1.5-S1.8, S3.1, S4.4, S5.2.

**Definition of Done:**
- [ ] Full role/ownership matrix is automated.
- [ ] Cookie, CSRF, refresh reuse, rate-limit, and redaction tests pass.

### Story 7.4: Add API Contract and Error Compatibility Tests

As a frontend and backend team,
I want the OpenAPI and error contracts checked automatically,
So that independently built clients and services cannot drift.

**Acceptance Criteria:**

**Given** an API endpoint is implemented
**When** contract tests inspect its schema
**Then** paths, request fields, response envelopes, role projections, status values, pagination, and stable errors match the architecture.

**Given** validation, auth, not-found, conflict, provider, rate-limit, and server errors occur
**When** responses are serialized
**Then** the documented error shape and `X-Request-ID` are present without internal details.

**Given** frontend API clients are generated or typed
**When** the OpenAPI contract changes
**Then** the client check identifies incompatible changes before merge.

**Technical Notes:** FastAPI OpenAPI export, schema snapshots or generated client, contract tests; no message-text parsing in frontend.

**Dependencies:** S1.6, S2.3, S2.4, S4.4, S5.4.

**Definition of Done:**
- [ ] Contract tests cover all documented endpoint groups.
- [ ] Error envelope/projection/status/pagination compatibility is tested.

### Story 7.5: Add Observability and Health Operations

As an operator,
I want health checks, correlation IDs, and redacted structured logs,
So that failures can be diagnosed without exposing sensitive data.

**Acceptance Criteria:**

**Given** `/health/live` is requested
**When** the process is running
**Then** it returns liveness without requiring MySQL or the routing provider.

**Given** `/health/ready` is requested
**When** database connectivity or migration compatibility fails
**Then** readiness returns a non-success response while liveness remains independent.

**Given** a request enters the API
**When** it is handled
**Then** a correlation ID is generated/propagated, returned in `X-Request-ID`, and included in safe structured logs.

**Given** auth, route, booking, transition, or admin operations are logged
**When** logs are emitted
**Then** passwords, tokens, keys, and unnecessary precise location data are redacted.

**Technical Notes:** middleware, structured logger, health router, readiness dependency checks, metrics hooks.

**Dependencies:** S1.1-S1.3, S2.2, S4.4.

**Definition of Done:**
- [ ] Liveness/readiness endpoints and tests exist.
- [ ] Correlation and redaction behavior is tested.
- [ ] Routing/provider and transition metrics are emitted.

### Story 7.6: Harden Dependencies, Configuration, and Production Security

As a project owner,
I want production security controls and reproducible dependencies,
So that the portfolio MVP can be evaluated without avoidable security gaps.

**Acceptance Criteria:**

**Given** dependencies are installed
**When** lockfiles and vulnerability checks run
**Then** exact versions are reproducible and high-severity findings fail the security check or are documented with owner/mitigation.

**Given** production configuration is loaded
**When** the application starts
**Then** debug is disabled, HTTPS/CORS/security headers are enforced, secrets come from the environment/secret manager, and a least-privileged MySQL user is used.

**Given** credentials or routing provider calls are abused
**When** rate limits and provider timeouts apply
**Then** requests are bounded and return stable retryable errors.

**Technical Notes:** dependency lockfiles, security scan, CORS/security headers, rate-limit middleware, secret checklist; preserve local root compatibility only for development.

**Dependencies:** S1.2, S1.5, S7.1, S7.5.

**Definition of Done:**
- [ ] Dependency versions are locked and scanned.
- [ ] Production configuration/security checklist passes.
- [ ] Rate limits, headers, CORS, and provider timeout tests pass.

### Story 7.7: Validate Staging Deployment and End-to-End Ride Flow

As a release owner,
I want a documented staging deployment and complete smoke test,
So that the system can be evaluated from registration through Ride history.

**Acceptance Criteria:**

**Given** staging is deployed with environment-managed secrets
**When** migrations and health checks run
**Then** the API becomes ready, frontend connects to the versioned API, and no development credential is used.

**Given** a Customer, verified Driver, and Admin test account exist
**When** the smoke flow runs
**Then** it completes register -> login -> estimate -> book -> accept/assign -> start -> complete -> history.

**Given** a smoke step fails
**When** the release job reports it
**Then** the failing role, endpoint/surface, correlation ID, and recovery action are recorded.

**Given** a deployment must be reverted
**When** rollback is initiated
**Then** the documented compatible application/migration rollback procedure is followed without deleting historical Rides or audit records.

**Technical Notes:** staging deployment, migration command, frontend hosting, API health/readiness, seeded test data, smoke/E2E test, backup/restore drill documentation.

**Dependencies:** S7.1-S7.6, S5.5, S6.7.

**Definition of Done:**
- [ ] Staging deployment is reproducible from documented commands.
- [ ] End-to-end smoke flow passes for all three roles.
- [ ] Backup/restore and rollback procedures are documented and exercised.
- [ ] Final security, accessibility, contract, and performance checks are attached to the release.

## Story Dependency Order

S1.1 -> S1.2 -> S1.3 -> S1.4 -> S1.5 -> S1.6 -> S1.7 -> S1.8

S2.1 -> S2.2 -> S2.3 -> S2.4 -> S2.5

S3.1 -> S3.2 -> S3.3

S4.1 -> S4.2 -> S4.3 -> S4.4 -> S4.5 -> S4.6

S5.1 -> S5.2 -> S5.3 -> S5.4 -> S5.5

S6.1 -> S6.2 -> S6.3 -> S6.4 -> S6.5 -> S6.6 -> S6.7

S7.1 -> S7.2 -> S7.3 -> S7.4 -> S7.5 -> S7.6 -> S7.7

Cross-epic gates: S1.8 enables frontend stories; S2.4 enables customer/driver/admin Ride stories; S4.6 enables final admin reporting and E2E; S6 stories may be developed alongside their corresponding API stories but cannot claim completion before the required API contract exists.

## Implementation Sequence

1. Complete S1.1-S1.8 for the account vertical slice.
2. Complete S2.1-S2.5 for Customer estimate and booking.
3. Complete S3.1-S3.3 for Customer Ride history and cancellation.
4. Complete S4.1-S4.6 for Driver operations and lifecycle transitions.
5. Complete S5.1-S5.5 for Admin operations and reporting.
6. Implement S6.1-S6.7 alongside each vertical slice and complete cross-surface accessibility QA.
7. Complete S7.1-S7.7 for automated validation, security, operations, staging, and release.

## Final Review for Missing Features

- FR1-FR3: covered by S1.4-S1.7.
- FR4-FR5: covered by S2.1-S2.5.
- FR6 and FR14: covered by S3.1-S3.3 and S7.2.
- FR7-FR10: covered by S4.1-S4.6.
- FR11-FR13: covered by S5.1-S5.5.
- UX-DR1-UX-DR15: covered by S2.5, S3.3, S6.1-S6.7, and cross-surface states in S7.7.
- NFR1-NFR7: covered by S1.2, S1.5-S1.8, S7.1-S7.7, and UX accessibility stories.
- Approved lifecycle preserved: `pending -> driver_assigned -> started -> completed`; cancellation is allowed only before Started; rejection requeues Pending; release clears assignment and requeues Pending.
- No payment, live tracking, notifications, ratings, chat, navigation, payouts, or multi-city features were added.
- Remaining product decisions: routing provider/service area, currency/timezone values, fare minimum/rounding policy, retention policy, and rejection timeout remain deferred as documented in the PRD/architecture.
