---
title: RideNow Experience Spine
status: draft
sources:
  - {planning_artifacts}/prds/prd-ride-2026-08-20/prd.md
  - _bmad/scripts/ride.md
updated: 2026-08-20
---

# RideNow - Experience Spine

> Responsive web experience for a portfolio-quality single-service-area ride MVP. Paired with `DESIGN.md`; DESIGN.md owns visual identity, this document owns behavior. The spines win over mockups or implementation interpretation.

## Foundation

Responsive web, mobile-first, with desktop/tablet/mobile parity. Customer booking is optimized for one-handed completion on mobile and fast scanning on desktop. Driver and Admin surfaces prioritize information density and action certainty over marketing polish.

The UI system should implement the behavioral contracts below using reusable components. Every screen supports loading, empty, error, and permission states. The product does not require live GPS tracking or push notifications in v1; status refresh is explicit or page-driven.

Visual tokens are defined in `DESIGN.md` and referenced as `{colors.accent}`, `{colors.surface-inverse}`, `{rounded.sm}`, and `{spacing.5}`.

## Information Architecture

| Surface | Reached from | Purpose | Primary actor |
|---|---|---|---|
| Landing / Home | Public entry | Explain value and begin booking | Visitor / Customer |
| Login | Navbar or protected route | Authenticate | All roles |
| Register | Navbar or Login | Create Customer account | Visitor |
| Book Ride | Navbar, Home CTA, Dashboard CTA | Enter route and confirm Ride | Customer |
| Customer Dashboard | Login redirect | Quick booking, upcoming Ride, recent Rides | Customer |
| My Rides | Customer nav | Filter and inspect Ride history | Customer |
| Ride Detail | Ride card | Follow status, route, fare, cancel if allowed | Customer |
| Profile | Avatar/menu | Update identity and password | All roles |
| Driver Dashboard | Driver login redirect | Availability, requests, active Ride, earnings | Driver |
| Admin Dashboard | Admin login redirect | Stats and operational queue | Admin |
| User Management | Admin sidebar | Search/block users | Admin |
| Driver Management | Admin sidebar | Approve/block Drivers | Admin |
| Ride Management | Admin sidebar | Filter, assign, cancel Rides | Admin |

Desktop Admin uses a persistent sidebar; tablet collapses it to icons; mobile opens it as a sheet. Customer navigation stays shallow: Home, Book Ride, My Rides, Profile.

## Voice and Tone

RideNow speaks in short, calm, precise sentences. It tells users what happened and what they can do next. Never blame the user, overpromise arrival, or hide an estimate behind vague language.

| Situation | Use | Avoid |
|---|---|---|
| Primary CTA | `Review ride` / `Confirm ride` | `Let's go!` |
| Estimate | `Estimated fare` | `Final price` when no payment exists |
| Pending | `Finding the next step for your ride.` | `Please wait...` |
| Driver assigned | `Your driver is assigned.` | `Your driver is on the way` unless Started |
| Completed | `Ride completed.` | Celebratory gamification |
| Error | `We couldn't calculate this route. Check the locations and try again.` | `Something went wrong` |
| Empty rides | `Your next ride starts here.` | `No data found` |
| Cancel confirm | `Cancel this ride?` | `Are you sure you want to cancel?` |
| Success toast | `Ride booked. Booking ID {id}.` | `Success!` |

## Component Patterns

Behavioral rules; visual treatment lives in `DESIGN.md`.

| Component | Use | Behavioral rules |
|---|---|---|
| Navbar | Public/customer surfaces | Book Ride remains visible on desktop and mobile; active destination is announced; menu closes on selection or Escape. |
| Booking stepper | Book Ride | Three steps: Route, Vehicle, Review. Step completion is visible; users can return to an earlier step without losing valid input. |
| Location search | Route step | Debounced suggestions; keyboard arrows move selection; Enter chooses; invalid/out-of-area location blocks progression with inline explanation. |
| Vehicle selection | Vehicle step | Cards behave as a single-select group; full card is clickable; selected option is announced; fare and capacity remain visible. |
| Estimate summary | Vehicle/review | Always shows Pickup location, Destination, Vehicle type, distance, duration, Estimated fare, and estimate timestamp. |
| Confirm CTA | Review | Disabled until valid route, Vehicle type, and estimate exist; loading preserves width; retry does not duplicate a Ride. |
| Ride card | My Rides/dashboard | Click opens Ride Detail; status and cancellation affordance are visible without opening; driver data appears only when assigned. |
| Status timeline | Ride Detail | Shows current status and completed prior statuses; future states are quiet; status updates are announced when refreshed. |
| Availability toggle | Driver Dashboard | Confirmation is not required for ordinary toggles; blocked/unverified Drivers see disabled state with reason. |
| Request row | Driver Dashboard | Shows route, requested time, Vehicle type, estimate, and accept/reject actions; accepting locks row immediately and handles conflict. |
| Admin table | Management surfaces | Search/filter state persists during paging; action menus include consequence and require confirmation for blocking/cancellation. |
| Toast | Global feedback | `aria-live="polite"` for confirmations and `assertive` for destructive failures; critical details remain inline. |
| Dialog | Cancellation/blocking | One dialog level only; initial focus on least destructive action; Escape closes without mutation. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| Cold load | Any | Skeletons match final layout; page title remains visible. |
| Route incomplete | Book Ride | CTA disabled with helper text listing missing fields; no red error before interaction. |
| Route calculating | Book Ride | Show progress beside estimate; preserve entered locations; prevent duplicate requests. |
| Route failed | Book Ride | Inline error at route section, retry action, no invented fare. |
| No rides | My Rides | One clear sentence and Book Ride CTA. |
| Filter empty | My Rides/Admin | State what filter produced no results and offer clear filters. |
| Pending ride | Customer Ride Detail | Timeline stops at Pending; cancellation available if policy allows. |
| Assigned ride | Customer/Driver | Customer sees Driver details; Driver sees Start action; both see same status. |
| Started ride | Customer/Driver | Customer sees status and route; cancel hidden/disabled; Driver sees Complete action. |
| Completed ride | History | Final state, timestamps, final fare if available; no mutation actions. |
| Cancelled ride | History/detail | Cancellation reason/timestamp visible; no active actions. |
| Permission denied | Any | Do not expose unauthorized data; route to the correct role surface with a concise message. |
| Session expired | Any protected surface | Preserve safe form input where possible, explain re-authentication, return user to the attempted surface after login. |
| Network error | Any mutation | Keep user input/state, show retry, never imply a Ride was created until server confirmation. |

## Interaction Primitives

- Primary pointer action is click/tap; all actions are keyboard reachable.
- `Tab` follows visual reading order; `Enter` activates focused controls; `Escape` closes menus/dialogs.
- Location suggestions support Arrow Up/Down and Enter; selected suggestion has an accessible active state.
- Vehicle selection uses radio semantics even when rendered as cards.
- Forms validate on blur after first interaction and on submit; errors sit next to the relevant field.
- Destructive cancellation/blocking uses a dialog with explicit consequence and a non-destructive default.
- No hover-only actions on mobile; row actions remain visible or available in an accessible overflow menu.
- Reduce Motion disables route-progress animation and uses instant status changes.
- No carousel, infinite scroll, auto-advancing content, or modal stacking beyond one level in v1.

## Accessibility Floor

- Target WCAG 2.2 AA for responsive web.
- Every input has a persistent visible label, programmatic name, description, and error association.
- Color never carries status alone; every Ride status includes text and an icon/shape distinction.
- Minimum interactive target is 44x44 CSS px; primary booking CTA is at least 48px high.
- Focus ring uses `{colors.focus}` and remains visible against both `{colors.canvas}` and `{colors.surface-inverse}`.
- Dialog focus is trapped and returned to the invoking control on close; Escape is supported.
- Live route calculation, mutation confirmation, status update, and toast content use appropriate `aria-live` regions.
- Tables expose headers and row actions; mobile cards preserve the same semantic ordering.
- Text zoom to 200% must not hide the booking CTA or require two-dimensional scrolling for core customer flows.
- Reduced-motion preference removes nonessential transitions.
- Authentication, booking, cancellation, and status flows are tested with keyboard only and a screen reader before handoff.

## Responsive & Platform

| Breakpoint | Customer behavior | Driver/Admin behavior |
|---|---|---|
| `>= 1200px` | Hero booking widget overlaps hero edge; Book Ride uses two columns: flow left, sticky summary right. | Persistent sidebar; tables and summary rail visible. |
| `768-1199px` | Booking remains two columns only when summary has room; otherwise stacks summary below review. | Sidebar collapses to icon rail; tables prioritize key columns and use detail drawer. |
| `< 768px` | Single-column stepper; sticky bottom CTA after valid review; location and vehicle cards full width. | Top bar plus sheet navigation; request rows become stacked cards; admin tables become searchable cards with explicit fields. |

Do not merely scale desktop. On mobile, the route is a vertical pair, Vehicle type is a horizontal scroll-free stack, the review summary is a full-width section, and the CTA is reachable without returning to the top.

## Key Flows

### Flow 1 - Priya books a ride

1. Priya opens Home and chooses `Book a ride`.
2. Route step requests Pickup location and Destination; suggestions confirm each selection.
3. Vehicle step shows Bike, Auto, Mini, Sedan, and SUV with distance, duration, and Estimated fare.
4. Priya selects a Vehicle type and chooses `Review ride`.
5. Review step repeats the route, Vehicle type, fare, duration, and requested Pickup time.
6. She chooses `Confirm ride`; button enters loading and remains stable.
7. **Climax:** confirmation screen shows `Ride booked`, booking ID, Pending status, and `View my rides`.
8. If route calculation fails, the flow stays on Route with entered values preserved and a retry action.

### Flow 2 - Arjun follows and cancels before start

1. Arjun opens Customer Dashboard and sees the upcoming Ride.
2. He opens Ride Detail and reads the timeline at Pending or Driver Assigned.
3. He chooses `Cancel ride`; dialog names the cancellation consequence.
4. **Climax:** the timeline changes to Cancelled and the card leaves Upcoming rides.
5. If status is Started between display and confirmation, the server rejects cancellation and the UI refreshes to Started without losing context.

### Flow 3 - Meera accepts and completes

1. Meera signs in and sees her availability state and request count.
2. She turns availability on; verified eligibility is checked server-side.
3. She opens a request row and reviews route, requested time, Vehicle type, and Estimated fare.
4. She chooses `Accept`; the row becomes Driver Assigned and the Start action appears.
5. She chooses `Start ride`; confirmation updates the shared status timeline.
6. She chooses `Complete ride`; completion records time and Final fare if available.
7. **Climax:** Completed appears in her summary and earnings count without a celebratory interruption.

### Flow 4 - Daniel assigns an operational ride

1. Daniel opens Admin Dashboard and sees Pending rides, available verified Drivers, and current operational counts.
2. He opens Ride Management, filters Pending, and opens a Ride row.
3. Assign dialog lists only eligible Drivers and explains why blocked/unverified/incompatible options are unavailable.
4. He confirms assignment; the row updates to Driver Assigned and the audit event is visible in detail.
5. **Climax:** dashboard count and Customer/Driver surfaces reflect the same persisted status.

## Page Blueprint

### Landing / Home

- Inverse navbar and hero with headline `A clearer way to get moving.`
- Booking widget is the hero's practical anchor: Pickup location, Destination, Vehicle type preview, Estimated fare when valid, `Book a ride` CTA.
- Below fold: three-step explainer, vehicle comparison, safety/trust commitments, restrained testimonial strip, optional app promotion marked v2/non-functional, footer.
- The first viewport must show the route action and a hint of the next section; no testimonial or app promotion precedes booking.

### Login / Register

- Centered form with a quiet inverse side panel on desktop and single column on mobile.
- Persistent labels, password visibility toggle, validation summary on submit, disabled/loading button, recovery and registration links.
- Remember-me is included only if the approved session policy supports it; otherwise omit rather than imply persistent auth.

### Book Ride

- Three-step stepper: Route, Vehicle, Review.
- Sticky summary on desktop; stacked review on mobile.
- Estimate language is explicit: `Estimated fare`, with route timestamp and no payment implication.
- Confirmation is a success state, not a blank redirect: booking ID, Pending status, next action, and link to My Rides.

### My Rides / Customer Dashboard

- Dashboard prioritizes one upcoming Ride, quick booking, saved locations only if the feature is later approved, and recent Rides.
- My Rides uses Upcoming, Completed, Cancelled tabs/filters with status badges and route-first cards.
- Empty states always route to Book Ride.

### Driver Dashboard

- Header owns availability toggle and verification state.
- Main workspace order: active Ride, available requests, completed rides, earnings summary.
- One active Ride receives visual priority; requests are dense and actionable.
- Accept/reject/start/complete actions reflect the lifecycle and are hidden or disabled when unauthorized.

### Admin Dashboard

- Persistent sidebar: Overview, Users, Drivers, Rides.
- Overview begins with operational counts and a pending queue, not ornamental charts.
- Management surfaces use search, filters, pagination, row-level actions, confirmation dialogs, and audit details.
- Mobile prioritizes search/filter and converts rows into labeled detail cards.

## Inspiration & Anti-patterns

- **Borrow:** the route-first confidence of mobility products, the clarity of modern fintech confirmation screens, and the scanability of mature SaaS admin tables.
- **Reject:** ride-hailing map theatrics without live tracking, dark neon gradients, oversized marketing heroes, dashboard grids filled with meaningless statistics, and carousels that hide important information.
- **Principle:** premium comes from hierarchy and certainty, not ornament.

## Blueprint Handoff

Frontend implementation should map each page to route-level components, keep DESIGN.md tokens as the single visual source, and use the component behavior tables as acceptance criteria. The minimum screen states to design/test are: route incomplete, route calculating, route failed, estimate ready, booking loading, booking success, empty rides, pending, assigned, started, completed, cancelled, permission denied, session expired, and mutation/network failure.
