# QueueNova — Phase 1

Windows PowerShell: extract this project, open its root in VS Code, and run `npm install` then `npm run dev`. Visit http://localhost:3000 (redirects to /dashboard).

Requires Node >=22.13 (supported LTS recommended). Run all root commands from this directory. No external credentials needed. Dependency ranges resolve at install; commit the resulting package-lock.json. Use `npm ci` on subsequent clean installs.

## Commands
- `npm run dev` — Next.js application
- `npm run dev:realtime` — optional standalone local Socket.IO foundation, port 4000; not connected to demo
- `npm run test` — shared queue unit tests
- `npm run typecheck` — workspace TypeScript checks
- `npm run lint` — Next.js ESLint
- `npm run build` — production web build
- `npm run start -w @queuenova/web` — serve compiled web app

## Demo checks
Initial stats total 3, waiting 2, at counter 0, completed 1. Generate A004. Call A002, start, complete. Total 4, waiting 2, at counter 0, completed 2. Refresh and check persistence; open a second same-origin tab and check sequential changes. Toggle theme. Reset demo. Health: http://localhost:3000/api/health. Optional realtime health: http://localhost:4000/health.

## Scope
Fictional single-service, single-counter localStorage demo with storage-event synchronization across same-origin tabs. No cross-device synchronization, real customer data, secure authorization, database, production concurrency safeguards or marketing site. Concurrent tab writes can conflict. Theme is session UI state. The realtime process exposes health and a harmless readiness event only and binds loopback. Full token lifecycle, real persistence, authenticated rooms and other modules are later phases. No production use.

The UI includes manually authored shadcn-compatible Button/Card and configuration; no CLI generation needed. Uses a local system font to avoid build-time font network access. The supplied source has no lockfile until dependencies are installed. npm registry was inaccessible in the authoring runtime; full Next build and Vitest suite were not executed there. Run the verification commands locally.
