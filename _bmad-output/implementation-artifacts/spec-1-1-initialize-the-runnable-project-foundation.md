---
title: 'S1.1 Initialize the Runnable Project Foundation'
type: 'feature'
created: '2026-08-20'
status: 'done'
baseline_commit: 'NO_VCS'
review_loop_iteration: 0
context:
  - 'D:/ride/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** RideNow has no application workspace, so later account and ride stories lack stable frontend, backend, database, and local runtime entry points.

**Approach:** Create React/Vite and FastAPI shells with Docker Compose services for frontend, backend, and MySQL. Add only liveness, a non-empty frontend shell, module boundaries, persistent local storage, and startup/build checks.

## Boundaries & Constraints

**Always:** Keep backend routers thin; preserve the layered modular-monolith structure; use environment-driven configuration; expose no credentials or secrets; provide `GET /health/live`; keep the MySQL volume persistent; use the approved service names and application entry points.

**Ask First:** None for this story.

**Never:** Do not implement registration, authentication, migrations, business models, routing, fare calculation, Ride APIs, production deployment, or unrelated UI features. Do not hardcode credentials or add a second architecture.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Local startup | Docker Compose with environment values from `.env.example` | Frontend, backend, and MySQL services start; frontend is reachable; backend exposes liveness | Startup failure identifies the service without printing secrets |
| Liveness | `GET /health/live` while backend process runs | Successful non-sensitive liveness response | No database dependency or stack trace |
| Persistent database | Stop/recreate MySQL container with the named local volume retained | MySQL data directory remains available | Compose reports a clear volume/service error |
| Invalid build | Backend import or frontend build fails | The relevant check exits nonzero | Failure output contains no credentials |

</frozen-after-approval>

## Code Map

- `docker-compose.yml` -- local orchestration for frontend, backend, and MySQL; use a named persistent MySQL volume and health-aware dependencies.
- `backend/Dockerfile` -- backend development/runtime image and Uvicorn entry point.
- `backend/app/main.py` -- FastAPI application factory, router registration, and `/health/live`.
- `backend/app/core/` -- settings/security boundary; no business logic in this story.
- `backend/app/database/`, `models/`, `schemas/`, `routers/`, `services/`, `domain/`, `repositories/`, `dependencies/`, `integrations/`, `middleware/` -- approved backend boundaries.
- `frontend/Dockerfile` -- frontend development/runtime image and Vite entry point.
- `frontend/src/main.jsx`, `frontend/src/App.jsx` -- React bootstrap and non-empty root shell.
- `frontend/src/api/`, `components/`, `features/`, `pages/`, `routes/`, `hooks/`, `constants/`, `utils/`, `styles/`, `types/` -- approved frontend module boundaries.
- `backend/.dockerignore`, `frontend/.dockerignore`, `.gitignore` -- exclude local environments, caches, dependencies, and build output.
- `backend/requirements.txt`, `frontend/package.json` -- minimal dependencies and scripts.

## Tasks & Acceptance

**Execution:**
- [x] Create the backend module tree and minimal FastAPI app -- establish the Uvicorn boundary.
- [x] Create the frontend module tree and minimal React shell -- establish the Vite boundary.
- [x] Add Dockerfiles and `docker-compose.yml` -- provide one-command local frontend/backend/MySQL startup with a persistent named volume.
- [x] Add safe environment examples and ignore rules -- prevent credentials, dependencies, and build artifacts from entering source control.
- [x] Add liveness and service health checks -- distinguish process liveness from later readiness.
- [x] Run the foundation startup/build checks -- verify the story's runnable result and edge cases.

**Acceptance Criteria:**
- Given a clean checkout with Docker and the example environment configured, when the Compose stack starts, then frontend, backend, and MySQL services become reachable and MySQL uses a persistent named volume.
- Given the backend service is running, when `GET /health/live` is requested, then it returns success without requiring MySQL and without exposing secrets or stack traces.
- Given the frontend service is running, when its development URL is opened, then the React root renders non-empty content.
- Given the approved architecture is inspected, when the initial tree is checked, then all listed backend and frontend module boundaries exist and no business feature code is added.
- Given backend imports and frontend build are run, when either check fails, then it exits nonzero with no credential values in output; when both pass, the foundation is considered runnable.

## Design Notes

The local Compose stack is intentionally a development shell, not a production deployment. Keep the frontend and backend independently runnable outside Compose so later CI and staging work can reuse the same entry points. Health-aware startup ordering may wait for MySQL availability, but `/health/live` itself must remain process-only.

## Verification

**Commands:**
- `docker compose config` -- expected: valid Compose configuration with frontend, backend, MySQL, and named volume.
- `docker compose build` -- expected: frontend and backend images build successfully.
- `docker compose up -d` -- expected: all local services start and remain healthy/reachable.
- `python -c "from app.main import app; print(app.title)"` from `backend/` -- expected: FastAPI imports successfully.
- `npm run build` from `frontend/` -- expected: Vite production build succeeds.
- `git grep -n -E 'MYSQL_PASSWORD=|SECRET_KEY=|ROUTING_API_KEY=' -- ':!*.example'` when git is available -- expected: no hardcoded secret assignments.

**Manual checks (if no CLI):**
- Open the frontend URL and confirm non-empty root content; request `/health/live`; recreate the MySQL container without deleting its named volume and confirm the volume remains attached.

## Suggested Review Order

**Runtime orchestration**

- Health-aware local services and persistent database storage.
  [`docker-compose.yml:1`](../../docker-compose.yml#L1)

- Backend image establishes the independent Uvicorn entry point.
  [`Dockerfile:1`](../../backend/Dockerfile#L1)

**Application entry points**

- Process-only liveness remains independent from MySQL.
  [`main.py:8`](../../backend/app/main.py#L8)

- Frontend bootstrap renders a non-empty root shell.
  [`App.jsx:1`](../../frontend/src/App.jsx#L1)

**Supporting boundaries**

- Environment values stay outside application source and images.
  [`settings.py:1`](../../backend/app/core/settings.py#L1)

- Frontend production build and runtime scripts define the Vite boundary.
  [`package.json:1`](../../frontend/package.json#L1)
