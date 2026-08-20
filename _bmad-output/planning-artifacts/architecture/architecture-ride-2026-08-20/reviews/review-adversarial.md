# Architecture Spine Review - Adversarial

## Verdict
Not divergence-safe until the cross-boundary contracts below are made executable.

## Findings

- **Critical:** Idempotency key scope, payload binding, replay storage, and transaction semantics are unspecified; two services can both create a Ride while obeying AD-10.
- **High:** Status casing and `ACCEPTED` versus `DRIVER_ASSIGNED` wire semantics can diverge between frontend and backend. Publish one canonical enum and generated contract.
- **High:** Cookie authentication and CSRF behavior remain conditional/deferred, allowing browser and API builders to implement incompatible security models.
- **High:** Estimate expiry does not define how booking binds to the routing result and pricing snapshot. A client can submit a valid-looking estimate with changed inputs unless the server binds an immutable estimate record/token.
- **High:** API envelopes and role-specific projections are underspecified; frontend and backend can disagree on `data` shape and which Driver fields are safe per actor.
