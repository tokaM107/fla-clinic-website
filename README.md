# FLA Clinic

A bilingual website and management platform for FLA Clinic.

## Project Overview

Provides information about clinic services, horse profiles, service bookings, customer accounts, and administrative management.

## Tech Stack

- Frontend: Next.js
- Backend: NestJS
- Database: PostgreSQL
- Intended hosting: Hostinger, with deployment details pending confirmation

## Structure

- `frontend/` — Website UI and customer dashboard
- `backend/` — APIs, business logic, and database layer
- `docs/` — SRS, diagrams, and meeting notes
- `assets/` — Shared project assets
- `AGENTS.md` — Repository instructions for coding agents

## Backend handoff

Start with the [backend setup and migration guide](backend/README.md) and the [system diagram and booking model](docs/diagrams/Booking-Core.md). After installing Node.js 24 and PostgreSQL, run these commands from the repository root on macOS or Linux.

```sh
cd backend
test -f .env || cp .env.example .env
npm run db:sync
npm run start:dev
```

Review your local PostgreSQL settings before syncing. After pulling team changes, stop the server, rerun `npm run db:sync` in backend and restart it. Share schema changes as new migration files. Keep secrets, database dumps and private records out of Git.
