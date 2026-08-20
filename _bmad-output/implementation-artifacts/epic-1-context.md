# Epic 1 Context: Join RideNow and manage a trusted account

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Deliver a runnable, secure account foundation for RideNow. Visitors can become Customers, users can authenticate and manage their own profiles, and every protected surface can consistently identify the current user and enforce Customer, Driver, or Admin access. The foundation must work locally through Docker while keeping production configuration secure and environment-driven.

## Stories

- Story 1.1: Initialize the Runnable Project Foundation
- Story 1.2: Configure Environment and Application Settings
- Story 1.3: Persist Identity and Session Data
- Story 1.4: Register a Customer Securely
- Story 1.5: Authenticate Users with Secure Sessions
- Story 1.6: Enforce Current User and Role Authorization
- Story 1.7: Manage Profile and Password
- Story 1.8: Establish Frontend Authentication State and Protected Routes

## Requirements & Constraints

- Registration validates required identity fields, email, password confirmation, and duplicate username/email conflicts; new public accounts are Customers.
- Users authenticate with secure browser sessions, can log out, and cannot access surfaces outside their role.
- Authenticated users can read/update their own name and phone and change password after current-password verification.
- Passwords use Argon2id-derived hashes; raw passwords, tokens, and security fields never appear in responses or logs.
- Customer, Driver, and Admin roles are deny-by-default and cannot be assigned through public profile/auth payloads.
- Local development supports the configured MySQL root credentials through environment variables; production uses a separate least-privileged database user through environment/secret management.
- The local application must provide liveness/readiness behavior, with liveness independent of database availability.

## Technical Decisions

- Use a layered modular monolith with hexagonal boundaries: thin FastAPI routers, application services for transactions, domain policies for rules, repositories for persistence adapters.
- Use React/Vite, FastAPI, SQLAlchemy, Pydantic, Alembic, Uvicorn, and MySQL; exact package versions are locked during foundation setup.
- Use `/api/v1`, Pydantic/OpenAPI contracts, canonical `{data: resource}` responses, stable machine-readable error codes, and correlation IDs.
- Store UUID-compatible identifiers and UTC timestamps. Persist users and refresh-token metadata with unique username/email/token-hash constraints.
- Use `ride_access`, `ride_refresh`, and `ride_csrf` cookies; state-changing requests echo `ride_csrf` through `X-CSRF-Token`. Refresh tokens rotate by family, detect reuse, and are revoked on logout/password change.
- Frontend auth state belongs in `AuthContext`; Axios sends credentials/CSRF, retries refresh once on 401, and role/protected routes are navigation guards only. Backend authorization remains authoritative.
- Never commit real credentials or expose backend secrets through frontend environment variables.

## UX & Interaction Patterns

- Use the RideNow DESIGN.md tokens: mineral canvas, inverse ink navigation, citrus primary action, Plus Jakarta Sans headings, DM Sans body, stable 48/52px controls, visible focus, and restrained elevation.
- Auth screens use persistent labels, password visibility, field-level errors plus summary, disabled/loading states, keyboard order, screen-reader announcements, and no Remember me until explicitly supported.
- Protected routing must avoid flashing protected content, preserve safe return location after session expiry, and provide accessible recovery feedback.

## Cross-Story Dependencies

- S1.1 precedes all other Epic 1 stories; S1.2 configures S1.1; S1.3 persists identity/session data before registration/authentication.
- S1.4 precedes S1.5; S1.5 precedes S1.6; S1.6 precedes profile management and protected business features.
- S1.8 consumes the backend session/auth contracts and enables later frontend feature stories.
- No prior Epic 1 implementation specs are complete; this is a new implementation slice.
