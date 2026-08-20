---
project: RideNow
created: 2026-08-20
source: _bmad-output/planning-artifacts/epics.md
status_file: _bmad-output/implementation-artifacts/sprint-status.yaml
sprints: 8
stories: 41
---

# RideNow Sprint Plan

This plan assigns each approved story exactly once. Sprints are dependency-ordered vertical increments; stories within a sprint are implemented in listed order where dependencies are chained.

## Sprint 1: Runnable Foundation and Test Spine

### Sprint Goal
Deliver a reproducible local stack with environment configuration, identity persistence, health behavior, and automated-check foundations.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S1.1 | Initialize the Runnable Project Foundation | P0 | None |
| S1.2 | Configure Environment and Application Settings | P0 | S1.1 |
| S1.3 | Persist Identity and Session Data | P0 | S1.1, S1.2 |
| S7.1 | Establish Automated Test and CI Foundations | P0 | S1.1-S1.3 |

### Expected Outcome
Docker Compose starts frontend, backend, and MySQL; configuration is environment-driven; migrations create identity/session tables; liveness/readiness behavior is testable; CI runs baseline checks.

### Testing Scope
Startup/build checks, Docker service health, configuration validation, migration tests, database isolation, and CI failure reporting.

### Risks / Blockers
Local development supports the configured root credentials through environment variables; production must use a separate least-privileged database user. Exact dependency versions must be locked here.

## Sprint 2: Secure Account and Role Access

### Sprint Goal
Deliver a complete secure account vertical slice: register, authenticate, authorize, manage profile, and restore frontend sessions.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S1.4 | Register a Customer Securely | P0 | S1.3 |
| S1.5 | Authenticate Users with Secure Sessions | P0 | S1.3, S1.4 |
| S1.6 | Enforce Current User and Role Authorization | P0 | S1.3, S1.5 |
| S1.7 | Manage Profile and Password | P1 | S1.6 |
| S1.8 | Establish Frontend Authentication State and Protected Routes | P0 | S1.5-S1.7 |
| S6.1 | Implement RideNow Design Tokens and Shared UI Primitives | P1 | S1.1, S1.8 |
| S6.3 | Build Accessible Authentication Screens | P1 | S1.4, S1.5, S1.8, S6.1 |

### Expected Outcome
A user can register, log in with secure cookies/CSRF, reach only the correct role route, update their account, change password, log out, and use accessible authentication screens.

### Testing Scope
Registration validation/conflicts, Argon2id hashing, refresh rotation/reuse, CSRF, 401/403 matrix, profile ownership, frontend interceptor retry behavior, keyboard and screen-reader auth flows.

### Risks / Blockers
Session cookie names, refresh-token family behavior, and CSRF header/cookie behavior are fixed by the architecture. No Remember me UI is included.

## Sprint 3: Customer Booking and Estimate

### Sprint Goal
Deliver the first revenue-shaped vertical slice: a Customer can enter a route, see a trustworthy estimate, select a Vehicle type, and create one Pending Ride.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S2.1 | Persist Vehicle Types and Pricing | P0 | S1.3 |
| S2.2 | Add Routing Provider Port and Mock Adapter | P0 | S1.2, S1.3 |
| S2.3 | Calculate and Persist Server-Bound Estimates | P0 | S2.1, S2.2, S1.6 |
| S2.4 | Create a Pending Ride from an Estimate | P0 | S2.3 |
| S2.5 | Build the Customer Booking Flow | P0 | S2.3, S2.4, S1.8 |
| S6.2 | Build Public Navigation and Home Booking Anchor | P1 | S6.1, S2.5 |

### Expected Outcome
A Customer completes Route -> Vehicle -> Review -> confirmation on desktop/mobile; the server binds booking to an expiring estimate and prevents duplicates.

### Testing Scope
Routing mock/provider failures, Decimal fare calculations, estimate expiry/ownership, idempotency/concurrency, booking API integration, location autocomplete keyboard behavior, responsive booking UI.

### Risks / Blockers
Routing provider, Service area, currency, timezone, and fare minimum/rounding policy remain deferred product decisions; use the mock adapter until selected.

## Sprint 4: Customer Ride Management

### Sprint Goal
Deliver customer visibility and control after booking: history, detail, lifecycle timeline, and eligible cancellation.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S3.1 | List and View Customer Rides | P0 | S2.4, S1.6 |
| S3.2 | Cancel an Eligible Customer Ride | P0 | S3.1, S1.6 |
| S3.3 | Build Customer Dashboard and Ride History UX | P1 | S3.1, S3.2, S1.8 |
| S6.4 | Build Customer Ride Surfaces | P0 | S3.1-S3.3, S6.1 |

### Expected Outcome
Customers can find upcoming/completed/cancelled Rides, inspect status and fare, cancel before Started, and recover clearly from stale or failed mutations.

### Testing Scope
Customer ownership/IDOR tests, cursor pagination, valid/invalid cancellation transitions, concurrency, status timelines, empty/error states, responsive cards and dialogs.

### Risks / Blockers
Status visibility is refresh-based in v1; live tracking, notifications, and payment remain out of scope.

## Sprint 5: Verified Driver Operations

### Sprint Goal
Deliver the Driver workflow from eligibility through completed Ride without invalid transitions or cross-driver access.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S4.1 | Persist Driver Profiles and Approval State | P0 | S2.1, S1.3 |
| S4.2 | Allow Drivers to Manage Availability | P0 | S4.1, S1.6 |
| S4.3 | Show Eligible Ride Requests to Drivers | P0 | S4.1, S4.2, S2.4, S1.6 |
| S4.4 | Accept or Reject a Ride Atomically | P0 | S4.2, S4.3, S2.4 |
| S4.5 | Release an Assigned Ride Before Start | P1 | S4.4 |
| S4.6 | Start and Complete an Assigned Ride | P0 | S4.4, S4.5 |
| S6.5 | Build Driver Workspace | P1 | S4.2-S4.6, S6.1 |

### Expected Outcome
A verified Driver can become available, accept/reject/release, start, complete, and review Ride outcomes; concurrent acceptance remains safe.

### Testing Scope
Driver eligibility, availability, role/ownership, concurrent accept, rejection/requeue, release clearing assignment, lifecycle transitions, final fare, and workspace conflict states.

### Risks / Blockers
Driver onboarding remains Admin-controlled; automated document verification and driver payouts are out of scope. Rejection timeout policy remains deferred.

## Sprint 6: Admin Operations and Reporting

### Sprint Goal
Give Admins safe operational control over users, Drivers, Rides, assignment, cancellation, and aggregate reporting.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S5.1 | List and Search Users as an Admin | P0 | S1.6, S1.7 |
| S5.2 | Activate, Block, and Unblock Users | P0 | S5.1, S1.5, S1.6 |
| S5.3 | Approve and Block Driver Profiles | P0 | S4.1, S5.1, S1.6 |
| S5.4 | List, Filter, Assign, and Cancel Rides as an Admin | P0 | S3.1, S4.3, S4.6, S1.6 |
| S5.5 | Provide Admin Dashboard Statistics | P1 | S5.4, S4.6 |
| S6.6 | Build Admin Operational Surfaces | P1 | S5.1-S5.5, S6.1 |

### Expected Outcome
Admins can search/manage accounts, approve/block Drivers, inspect/filter/assign/cancel Rides, view audited outcomes, and use a responsive operational workspace.

### Testing Scope
Admin authorization, redacted projections, state-change idempotency, Driver eligibility, Ride assignment/cancellation, aggregate/revenue correctness, table/card responsiveness.

### Risks / Blockers
Revenue excludes Estimated fare because payment/settlement is out of MVP. Admin actions must preserve historical Rides and audit records.

## Sprint 7: Cross-Surface Quality and Contract Hardening

### Sprint Goal
Make the complete functional system consistent, accessible, observable, and protected by lifecycle, security, and API contract tests.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S6.7 | Apply Responsive Accessibility and Cross-Surface QA | P0 | S6.2-S6.6 |
| S7.2 | Test Ride Lifecycle and Concurrency Invariants | P0 | S2.4, S3.2, S4.4-S4.6, S5.4 |
| S7.3 | Test Authorization, Ownership, and Session Security | P0 | S1.5-S1.8, S3.1, S4.4, S5.2 |
| S7.4 | Add API Contract and Error Compatibility Tests | P0 | S1.6, S2.3, S2.4, S4.4, S5.4 |
| S7.5 | Add Observability and Health Operations | P0 | S1.1-S1.3, S2.2, S4.4 |

### Expected Outcome
Core workflows have automated lifecycle/concurrency/security/contract coverage; accessibility and responsive QA is complete; health, correlation, redaction, and provider metrics are available.

### Testing Scope
Full authorization matrix, IDOR prevention, CSRF/session reuse, OpenAPI/error schema compatibility, status/audit atomicity, browser accessibility, health/readiness, logs and metrics.

### Risks / Blockers
Any unresolved provider, performance, or retention decision should be recorded as a release constraint rather than silently implemented.

## Sprint 8: Production Hardening and Staging Release

### Sprint Goal
Produce a reproducible, secure staging release with dependency controls, operational safeguards, and a complete three-role smoke flow.

### Stories

| Story | Name | Priority | Dependencies |
|---|---|---:|---|
| S7.6 | Harden Dependencies, Configuration, and Production Security | P0 | S1.2, S1.5, S7.1, S7.5 |
| S7.7 | Validate Staging Deployment and End-to-End Ride Flow | P0 | S7.1-S7.6, S5.5, S6.7 |

### Expected Outcome
Staging deploys from locked dependencies and environment-managed secrets; health checks pass; the end-to-end Customer/Driver/Admin flow and rollback/backup procedures are verified.

### Testing Scope
Dependency vulnerability scan, production configuration, CORS/HTTPS/security headers, rate limits, provider timeouts, deployment smoke, backup/restore, rollback, and final performance checks.

### Risks / Blockers
A live routing provider and finalized service-area/fare/retention values are required for production-like validation; the mock adapter supports development testing.

## Story Assignment Summary

| Sprint | Stories | Count |
|---|---|---:|
| Sprint 1 | S1.1, S1.2, S1.3, S7.1 | 4 |
| Sprint 2 | S1.4, S1.5, S1.6, S1.7, S1.8, S6.1, S6.3 | 7 |
| Sprint 3 | S2.1, S2.2, S2.3, S2.4, S2.5, S6.2 | 6 |
| Sprint 4 | S3.1, S3.2, S3.3, S6.4 | 4 |
| Sprint 5 | S4.1, S4.2, S4.3, S4.4, S4.5, S4.6, S6.5 | 7 |
| Sprint 6 | S5.1, S5.2, S5.3, S5.4, S5.5, S6.6 | 6 |
| Sprint 7 | S6.7, S7.2, S7.3, S7.4, S7.5 | 5 |
| Sprint 8 | S7.6, S7.7 | 2 |
| **Total** | **All approved stories** | **41** |

## Final Validation

- All 41 story IDs are assigned exactly once in this plan.
- Sprint order respects every explicit story dependency.
- Foundation and identity precede protected business features.
- Customer booking precedes ride management, Driver workflow, and Admin Ride operations.
- Driver lifecycle follows `pending -> driver_assigned -> started -> completed`; cancellation remains pre-Started; rejection/release requeue as approved.
- UX stories are coordinated with their corresponding API capabilities rather than deferred to an isolated frontend phase.
- Testing, security, observability, accessibility, and deployment are distributed across sprints and completed in the final hardening sequence.
- Existing PRD, UX, architecture, epics, and stories were not modified.

## Recommended First Implementation Story

**S1.1 - Initialize the Runnable Project Foundation**
