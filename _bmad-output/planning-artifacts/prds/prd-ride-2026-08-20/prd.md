---
title: RideNow
status: draft
created: 2026-08-20
updated: 2026-08-20
---

# PRD: RideNow

## 0. Document Purpose

This PRD converts `_bmad/scripts/ride.md` into a product contract for UX, architecture, and story planning. It defines the v1 customer, driver, and admin experience using glossary-anchored terms, named user journeys, stable functional-requirement IDs, measurable success metrics, explicit non-goals, and testable consequences. React/Vite, FastAPI, SQLAlchemy, MySQL, and JWT are retained as implementation constraints from the source brief and should be detailed in the architecture/addendum rather than treated as product value.

**Product posture:** portfolio-quality web MVP, not a production transportation marketplace. `[ASSUMPTION: v1 operates in one service area with manually managed drivers and no payment capture.]`

## 1. Vision

RideNow helps a customer request a predictable ride from a pickup location to a destination, understand the estimated cost before confirming, and see the ride progress through a transparent lifecycle. A verified driver can discover eligible requests, accept one, and complete it with clear status ownership. An admin can keep the small operating fleet and ride queue under control.

The v1 bet is that a focused, end-to-end booking flow with explicit fare estimates and reliable status transitions is more valuable for validating the concept than building a broad marketplace. The product optimizes for a complete, demonstrable ride journey over live dispatch sophistication.

`[ASSUMPTION: the initial target is a small local service or portfolio demonstration where a customer can tolerate manually assigned drivers and estimated rather than charged fares.]`

## 2. Target User

### 2.1 Jobs To Be Done

- **Customer:** When I need a local trip, I want to request a suitable vehicle, see an estimated fare and pickup time, and know whether my ride is pending, assigned, started, completed, or cancelled.
- **Driver:** When I am available and verified, I want to see eligible ride requests, accept one, and update its status without being able to alter another driver's ride.
- **Admin:** When rides or users need intervention, I want to inspect the queue, manage eligibility, assign drivers, and see operational totals with an auditable outcome.

### 2.2 Non-Users (v1)

- Riders needing multi-stop, scheduled recurring, corporate, accessible-vehicle, or cross-city booking.
- Drivers requiring automated payouts, navigation, or document verification integrations.
- Customers expecting card payments, live GPS tracking, ratings, chat, or guaranteed arrival times.

### 2.3 Key User Journeys

- **UJ-1. Priya books a local ride and sees a confirmed estimate.**
  - **Persona + context:** Priya is an authenticated customer planning a local trip from a known pickup location.
  - **Entry state:** She is on the Book Ride surface; no active ride exists.
  - **Path:** Enters pickup and destination; selects a vehicle type; reviews distance, duration, and estimated fare; confirms the request.
  - **Climax:** The system creates a Pending ride and shows its booking ID, estimate, and status.
  - **Resolution:** The ride appears in My Rides and can be cancelled while it remains Pending.
  - **Edge case:** If the route cannot be calculated or no valid vehicle is selected, confirmation is blocked with a recoverable error.

- **UJ-2. Arjun follows his ride from request to completion.**
  - **Persona + context:** Arjun is a customer whose Pending ride has been assigned to a verified driver.
  - **Entry state:** He opens the ride detail from My Rides.
  - **Path:** Sees Driver Assigned; later sees Started; refreshes the detail after the driver completes the trip.
  - **Climax:** The ride reaches Completed and the final fare is displayed if one exists.
  - **Resolution:** The ride remains in history and cannot be cancelled or edited.
  - **Edge case:** A cancellation or failed assignment shows the reason and the terminal status.

- **UJ-3. Meera accepts and completes an eligible ride.**
  - **Persona + context:** Meera is a verified, active driver with a matching vehicle type.
  - **Entry state:** She is authenticated on the Driver Dashboard and marked available.
  - **Path:** Reviews available Pending requests; accepts one; starts it only after assignment; completes it after the trip.
  - **Climax:** The ride reaches Completed and is included in her completed rides and earnings summary.
  - **Resolution:** She is free to accept another ride according to availability rules.
  - **Edge case:** A second driver cannot accept a ride already accepted by someone else.

- **UJ-4. Daniel resolves an operational exception.**
  - **Persona + context:** Daniel is an admin monitoring a ride queue.
  - **Entry state:** He is authenticated on the Admin Dashboard.
  - **Path:** Filters rides by status; reviews customer and driver data; assigns an eligible driver or cancels a ride when policy allows; inspects the resulting status.
  - **Climax:** The operational action is persisted with the acting admin and timestamp.
  - **Resolution:** The affected ride and dashboard totals reflect the change.
  - **Edge case:** The system rejects assignment to an unverified, blocked, unavailable, or incompatible driver.

## 3. Glossary

- **Customer** - An authenticated user who requests and views rides.
- **Driver** - A user with a Driver profile who may operate rides after verification.
- **Admin** - A user authorized to manage users, drivers, and rides.
- **Ride** - A request for transport belonging to one Customer and optionally one Driver.
- **Vehicle type** - One of Bike, Auto, Mini, Sedan, or SUV.
- **Pickup location** - The origin supplied for a Ride.
- **Destination** - The endpoint supplied for a Ride.
- **Estimated fare** - The fare calculated before completion from Vehicle type and route distance.
- **Final fare** - The fare recorded when a Ride is completed; absent in v1 if no payment or adjustment applies.
- **Ride status** - The lifecycle value Pending, Driver Assigned, Started, Completed, or Cancelled.
- **Verified driver** - A Driver approved by an Admin and eligible for assignment.
- **Service area** - The geographic area where v1 accepts Pickup locations and Destinations.

## 4. Features

### 4.1 Identity and Access

**Description:** Users register and authenticate. Role checks protect Customer, Driver, and Admin surfaces and APIs. Realizes UJ-1, UJ-3, and UJ-4.

**Functional Requirements:**

#### FR-1: Register a customer

A visitor can create a Customer account with full name, username, email, phone, and password.

**Consequences (testable):**
- Required fields and valid email format are enforced before account creation.
- Password confirmation must match and stored credentials are one-way hashed.
- Duplicate username or email returns a clear conflict response without creating a second account.
- A successful registration creates an active Customer and does not create a Driver or Admin.

#### FR-2: Authenticate and protect sessions

A registered user can log in with username or email and password, receive an access session, access authorized surfaces, and log out.

**Consequences (testable):**
- Invalid credentials do not reveal whether the username or email exists.
- Unauthenticated requests to protected endpoints are rejected.
- Customers cannot access Driver or Admin operations; Drivers cannot access Admin operations.
- Logout invalidates the active session according to the selected session policy.

`[ASSUMPTION: v1 uses short-lived JWT access tokens with a secure browser cookie or equivalent session mechanism; refresh and revocation policy requires confirmation.]`

#### FR-3: Manage profile

An authenticated user can view and update full name and phone number, and change their password after supplying the current password.

**Consequences (testable):**
- A password change rejects an incorrect current password and never returns the password.
- Profile updates validate field formats and apply only to the authenticated user.

### 4.2 Customer Booking

**Description:** A Customer enters a route, selects a Vehicle type, reviews a route-based estimate, and confirms a Ride. Realizes UJ-1.

#### FR-4: Request a ride estimate

A Customer can submit Pickup location, Destination, and Vehicle type within the Service area to receive an Estimated fare, distance, and duration.

**Consequences (testable):**
- Pickup location, Destination, and Vehicle type are required.
- Vehicle type is constrained to Bike, Auto, Mini, Sedan, or SUV.
- A route failure, out-of-area location, or invalid route prevents booking and gives a recoverable reason.
- The estimate records the route inputs, calculation version, distance, duration, currency, and timestamp.

`[ASSUMPTION: a geocoding/routing provider supplies distance and duration; provider, service area, units, quotas, and fallback behavior are open decisions.]`

#### FR-5: Create a Pending ride

An authenticated Customer can confirm a valid estimate and create one Ride with Pending status.

**Consequences (testable):**
- Confirmation persists Customer, route, Vehicle type, Pickup time, estimate, and timestamps.
- A booking ID is returned and the new Ride appears in the Customer's My Rides list.
- Repeated confirmation cannot create duplicate rides from the same submission.
- The system returns a conflict if the estimate has expired or its route inputs changed.

`[ASSUMPTION: v1 supports immediate booking and a requested Pickup time, but does not guarantee driver arrival time.]`

#### FR-6: View and cancel own rides

A Customer can list and inspect only their own Rides and can cancel a Ride before it reaches Started.

**Consequences (testable):**
- Ride list includes booking ID, route, Vehicle type, fare, booking date, and Ride status.
- Cancellation is allowed only for Pending or Driver Assigned rides and produces terminal Cancelled status.
- Cancellation after Started, Completed, or an existing Cancelled status is rejected without mutation.
- A Customer cannot read, modify, or cancel another Customer's Ride.

### 4.3 Driver Operations

**Description:** A verified Driver manages availability and an assigned Ride through the operational lifecycle. Realizes UJ-3.

#### FR-7: Onboard and verify drivers

An Admin can approve or block a Driver profile containing vehicle number, Vehicle type, and license number.

**Consequences (testable):**
- Only verified, active Drivers can become available for Ride assignment.
- Blocked or unverified Drivers cannot see eligible requests or update Rides.
- Approval and blocking record the acting Admin and timestamp.

`[ASSUMPTION: v1 creates Driver profiles through an admin-controlled process; self-service document upload is out of scope.]`

#### FR-8: View and accept eligible ride requests

A verified, available Driver can view eligible Pending Rides and accept one atomically.

**Consequences (testable):**
- The available list excludes blocked, cancelled, completed, or already assigned Rides.
- Accepting a Ride assigns the Driver and transitions status from Pending to Driver Assigned.
- Concurrent acceptance permits at most one Driver to succeed; other attempts receive a conflict.
- A Driver cannot accept an incompatible Vehicle type or a Ride outside policy.

#### FR-9: Reject or release a ride

A Driver can reject an available request, and an assigned Driver can release it only according to the reassignment policy.

**Consequences (testable):**
- Rejection does not expose the Ride as assigned to that Driver and records a reason when required.
- A Driver cannot reject or release another Driver's Ride.
- The resulting status and re-queue behavior are deterministic and visible to the Customer and Admin.

`[NOTE FOR PM: choose whether rejection leaves the Ride Pending, records a rejection event, or ends the Ride after a timeout.]`

#### FR-10: Start and complete an assigned ride

Only the assigned, verified Driver can transition a Ride from Driver Assigned to Started and from Started to Completed.

**Consequences (testable):**
- Start and complete reject all unauthorized actors and invalid prior statuses.
- Completion records completion time and Final fare according to the fare policy.
- Completed Rides appear in driver history and earnings totals; terminal Rides cannot be restarted.

### 4.4 Admin Operations

**Description:** Admins monitor and intervene in identity, Driver eligibility, Ride assignment, and aggregate operations. Realizes UJ-4.

#### FR-11: Manage users and drivers

An Admin can list, search, activate, block, approve, and inspect users and Driver profiles within their authorization.

**Consequences (testable):**
- Search supports username, email, or name without exposing password data.
- Blocking prevents new protected actions while preserving historical Ride records.
- Admin actions record actor, target, action, timestamp, and reason where applicable.

#### FR-12: Manage rides

An Admin can list all Rides, filter by Ride status, assign an eligible Driver, and cancel a Ride when policy permits.

**Consequences (testable):**
- Assignment rejects a blocked, unverified, unavailable, or incompatible Driver.
- Admin cancellation applies only to non-terminal Rides unless an explicit emergency policy is defined.
- Customer and Driver views reflect assignment or cancellation after persistence.

#### FR-13: View dashboard statistics

An Admin can view total users, total verified Drivers, total Rides, Pending Rides, Completed Rides, and total recorded revenue.

**Consequences (testable):**
- Counts are derived from persisted records and identify their reporting timestamp and timezone.
- Revenue excludes Estimated fare unless a Final fare or payment settlement exists.

### 4.5 Ride Lifecycle and Notifications

**Lifecycle:** `Pending -> Driver Assigned -> Started -> Completed`. `Pending -> Cancelled` and `Driver Assigned -> Cancelled` are terminal cancellation paths. Rejection must either return the Ride to Pending or follow a separately approved timeout policy. No transition may bypass authorization or move backward after Started.

#### FR-14: Expose ride status consistently

Customer, Driver, and Admin surfaces show the same persisted Ride status and timestamps.

**Consequences (testable):**
- Invalid transitions return a conflict and do not change the Ride.
- Status changes are ordered by server timestamps and retain an audit event.
- `[NON-GOAL for MVP]` live GPS tracking, push notifications, SMS, in-app chat, ratings, and driver navigation are not required; status is visible on refresh.

## 5. Cross-Cutting NFRs

- **Security:** Passwords are never stored in plain text; secrets and database credentials come from environment variables; authorization is enforced server-side; sensitive fields are excluded from responses; authentication failures are rate-limited. Exact limits and session storage require confirmation.
- **Privacy:** A Customer sees only their own Ride data; Driver access is limited to eligible or assigned Rides; Admin access is auditable. Retention and deletion rules remain open.
- **Reliability:** A persisted Ride transition is atomic and cannot be duplicated by retries or concurrent actors.
- **Performance:** `[ASSUMPTION: p95 API response under 500 ms excluding third-party routing; p95 route estimate under 3 seconds.]` Confirm before architecture sign-off.
- **Accessibility:** Web flows support keyboard navigation, visible focus, labels, readable contrast, and WCAG 2.1 AA as the target baseline.
- **Compatibility:** `[ASSUMPTION: current Chrome, Edge, Firefox, and Safari on supported desktop and mobile viewport sizes.]`
- **Observability:** Authentication failures, route failures, booking creation, status transitions, and admin actions are structured logs with correlation IDs and no secrets.

## 6. Constraints and Guardrails

### 6.1 Product and operational constraints

- v1 is a responsive web application with separate frontend and backend applications.
- Service area, routing provider, currency, timezone, and operating hours must be configured rather than hardcoded.
- Local development uses MySQL through environment variables; real credentials must never be committed.

### 6.2 Safety and data guardrails

- Only authorized actors may transition a Ride.
- Admin blocking must not delete historical Ride records.
- Audit records must not contain passwords, access tokens, or unnecessary sensitive data.

## 7. Non-Goals (Explicit)

- Card, wallet, cash, refund, receipt, tax, promo, or payment settlement workflows.
- Live map/GPS tracking, route navigation, push/SMS/email notifications, chat, ratings, disputes, or customer support tooling.
- Automated driver matching, surge pricing, driver payouts, or multi-city operations.
- Self-service driver document upload and automated identity/license verification.
- Native mobile apps; v1 is responsive web only.

## 8. MVP Scope

### 8.1 In Scope

- Customer registration, login, profile, route estimate, booking, ride history, and pre-start cancellation.
- Driver profile approval, availability, request visibility, accept/reject, start, and complete actions.
- Admin user/driver/ride management, assignment, cancellation, and dashboard counts.
- Server-side authorization, fare service, deterministic lifecycle transitions, audit events, loading/error/empty states, and responsive accessibility baseline.

### 8.2 Out of Scope for MVP

- Payment and settlement, because the initial validation target is booking and lifecycle clarity.
- Live location and proactive notifications, because v1 validates refresh-based status visibility first.
- Advanced marketplace automation, because the initial operating model assumes a small managed fleet.

## 9. Success Metrics

`[ASSUMPTION: targets below are portfolio-MVP validation targets and should be replaced with observed baselines after pilot usage.]`

### Primary

- **SM-1:** At least 80% of test customers complete a valid request from Book Ride to Pending Ride without staff intervention. Validates FR-4 and FR-5.
- **SM-2:** At least 95% of valid status-transition tests end in the expected state with no duplicate or unauthorized transition. Validates FR-8, FR-10, and FR-14.
- **SM-3:** At least 90% of assigned test rides reach Completed through the supported Driver flow. Validates FR-9 and FR-10.

### Secondary

- **SM-4:** Median time from estimate submission to displayed fare is under 3 seconds excluding provider outage. Validates FR-4.
- **SM-5:** 100% of sampled Customer accounts can access only their own Ride data. Validates FR-2 and FR-6.
- **SM-6:** 100% of sampled Admin interventions have actor and timestamp audit data. Validates FR-11 and FR-12.

### Counter-metrics

- **SM-C1:** Unauthorized-transition and authorization-test failure rate must remain 0%, even if this reduces workflow speed. Counterbalances SM-1 and SM-2.
- **SM-C2:** Route-estimate failure rate and fare discrepancy rate must be reported; conversion must not be improved by showing stale or fabricated estimates. Counterbalances SM-4.
- **SM-C3:** Customer cancellation rate and driver rejection rate must be monitored; faster completion must not hide poor assignment quality. Counterbalances SM-3.

## 10. Open Questions

1. What Service area, currency, timezone, and operating hours does v1 support?
2. Which geocoding/routing provider supplies distance and duration, and what happens during quota or provider failure?
3. Does v1 collect payment, support cash, or only record estimates and optional Final fare?
4. What exact JWT/session storage, expiry, refresh, logout, and revocation policy is required for the browser?
5. How are Driver profiles created, and what evidence does Admin approval require?
6. After Driver rejection, does a Ride return to Pending, wait for reassignment, or become Cancelled? Is there a timeout?
7. Can a Customer schedule a future Pickup time, or is Pickup time informational for immediate rides only?
8. What are the minimum fare, rounding, tax, and final-fare adjustment rules for each Vehicle type?
9. What user data and Ride history retention/deletion policy applies?
10. What browser/device support and performance targets are required for release?

## 11. Assumptions Index

- §0: v1 is a portfolio-quality web MVP, not a production marketplace; one service area; manually managed Drivers; no payment capture.
- §1: Initial target is a small local service or portfolio demonstration.
- §4.1 FR-2: Short-lived JWT access tokens use secure browser session storage; refresh/revocation remains open.
- §4.2 FR-4: A third-party routing provider supplies distance and duration.
- §4.2 FR-5: v1 supports immediate booking with a requested Pickup time but no guaranteed arrival time.
- §4.3 FR-7: Driver profiles use an Admin-controlled onboarding process without self-service document upload.
- §5: p95 response, route estimate, browser, and accessibility targets are provisional.
- §9: Success targets are portfolio-MVP validation targets, not production baselines.

## 12. Source-to-PRD Notes

The source brief remains at `_bmad/scripts/ride.md`. Its React/Vite/FastAPI/MySQL/JWT stack, page structure, fare examples, API intentions, and implementation phases were preserved where they support the product contract. Technical details requiring design decisions belong in the architecture artifact; unresolved product choices remain in §10 rather than being silently resolved.
