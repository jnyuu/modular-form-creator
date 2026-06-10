# Modular Form Creator — Frontend

This workspace contains a frontend and backend for the Modular Form Creator assignment.

Quick start (local dev):

## (option A)

- Start backend and Mongo only via Docker Compose:

```bash
# from project root
docker compose up -d
```

- Start frontend locally:

```bash
npm install
npm run dev
# open http://localhost:5173
```

## (option B)

- Start full stack (frontend in a container) with one command (bonus):

```bash
# builds backend and runs frontend dev server in a container
docker compose up --build
# open http://localhost:5173
```

## Notes:
- The frontend reads API base from `VITE_API_BASE` (defaults to `http://localhost:5001`).
- When running `docker compose up`, the `frontend` service is provided `VITE_API_BASE=http://backend:5001` so it communicates with the backend container.
- Business rules implemented:
  - Resource creation via name; resource name is immutable after creation.
  - `Basic Info` and `Project Details` are separate modules.
  - `Project Details` is disabled for draft resources until `Basic Info` has a `resourceName`.
  - Provisioning (PATCH `/api/resources/{id}/provisioning`) is the only way to mark a draft resource as `completed` and is allowed only when both modules are complete.
  - For completed resources, edits are buffered locally in the UI and sent only after explicit `PUT /api/resources/{id}` via the "Submit buffered changes" button.
  - Buffered edits are non-persistent and will be lost on refresh/close until submitted.

Files of interest:
- `src/pages/*` — added pages and routing
- `src/api/resources.ts` — API client (uses `VITE_API_BASE`)
- `docker-compose.yml` — added `frontend` service for dev
