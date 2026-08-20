# Architecture Spine Review - Rubric

## Verdict
Conditional fail. The spine has a coherent modular-monolith paradigm, strong lifecycle ownership, authorization boundaries, deployment topology, and a clean lint result. It needs executable contract detail for retries, fare estimates, authentication, and operational recovery before implementation handoff.

## Findings

- **High:** Fare snapshot rule requires pricing details to remain reproducible, but the Ride schema does not persist base fare and per-km rate or a separate estimate reference. Add those fields or an immutable estimate record.
- **High:** Idempotency is required but key scope, payload binding, replay storage, expiration, and transaction behavior are unspecified. Define the persistence and replay contract.
- **High:** Stack versions are policy-level rather than pinned/verified. Create a lockfile during foundation and record verified versions before implementation.
- **Medium:** Auth/session behavior remains conditional around refresh persistence, CSRF, logout invalidation, and Remember me. Choose one browser session contract before auth implementation.
- **Medium:** Operational recovery lacks concrete backup/restore targets, migration rollback rules, health/readiness behavior, and routing-provider controls.
