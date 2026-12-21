# Clinic FLA backend

## Local setup for the team

Use Node.js 24, npm and a running local PostgreSQL server. The local role needs permission to create databases for initial setup and tests. Keep PostgreSQL client tools including pg_dump on PATH. Run the following from the repository root on macOS or Linux.

```sh
cd backend
test -f .env || cp .env.example .env
npm run db:sync
npm run start:dev
```

On Windows, copy .env.example to .env only if .env does not exist. Keep existing credentials private. Edit PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE as needed before syncing. Defaults use localhost, port 5432, the OS username and fla_clinic. These scripts are for local development. Deployment remains undecided.

Open http://localhost:3000/api/services (or your configured PORT). An empty array is normal. To add two fictional, published, non-bookable examples locally, run `npm run db:seed`. Repeating it skips matching English names. Real customer data and secrets stay out of Git.

## Provisional account and booking API

- `POST /api/auth/register` creates a customer account with `email`, `displayName`, `password`, and optional `phone`.
- `POST /api/auth/sign-in` accepts `email` and `password`; successful registration/sign-in returns an HttpOnly `fla_session` cookie. `GET /api/auth/me` reads the session, and `POST /api/auth/sign-out` revokes it.
- Passwords are stored as scrypt hashes. Sessions are opaque random tokens stored as SHA-256 hashes in PostgreSQL and expire after 12 hours. The cookie is `Secure` when `NODE_ENV=production`; serve production only over HTTPS.
- `GET /api/horses` returns published display fields. `GET /api/account/horses` and `GET /api/account/bookings` require a customer session and are scoped to that customer. `GET /api/staff/bookings` requires the `staff` or `system_admin` role; fine-grained administrative roles remain to be defined.
- `POST /api/bookings` requires a customer session. The provisional request fields and fictional examples are in [Booking API Draft](../docs/api/Booking%20API%20Draft.md). New requests start with booking status `requested`; payment status and booked total remain unset until arrangements and costs are confirmed. Appointment requests reserve an open, unused 15-minute slot, but service association, configured working hours, and future-date validation are not yet enforced. Booking status values are constrained in PostgreSQL; staff status-transition endpoints are not implemented.

These routes are under review. Email verification and password recovery need an approved notification workflow; staff account enrollment and the exact administrative permission levels still need a project decision. The proposed service-to-booking mapping and service-specific fields need clinic approval before the endpoint is treated as a production contract.

## Pull team updates

Stop the dev server first. From backend on the shared branch, run

```sh
git pull --ff-only
npm run db:sync
npm run start:dev
```

db:sync installs locked dependencies with `npm ci --include=optional` and runs db:setup. Optional platform binaries are needed by the configured test and lint tools. Setup creates the database when absent and applies pending SQL files. For an existing core.sql installation, it compares public schema definitions with a temporary reference using pg_dump before recording the initial migration. If they differ, back up the database and reconcile the differences before retrying.

Every npm run start:dev runs migration:up first. Restart after pulling. A running watch process does not run npm prestart hooks on file changes. Git transfers migration files only. Local edits made directly in PostgreSQL stay local.

## Author a schema change

```sh
npm run migration:create -- add-horse-height
```

Edit the generated SQL file in database/migrations. Example only

```sql
-- Up Migration
ALTER TABLE horses ADD COLUMN height_cm numeric(5,2);

-- Down Migration
ALTER TABLE horses DROP COLUMN height_cm;
```

Run `npm run migration:up` and `npm run test:db`. Commit the new migration with the corresponding application changes and share through the team branch. Keep previously shared migrations unchanged. Use a new migration for corrections. Include required shared reference data in a migration. Optional development fixtures belong in database/seeds.

`npm run migration:down` reverts one migration. Review the down SQL and back up first. Dropping a column deletes its values. The initial schema blocks rollback. The next dev start reapplies any reverted files still present.

Check applied versions with `SELECT name, run_on FROM public.pgmigrations ORDER BY id;`. Never run database/check.sql against a working database. The test script runs it in an isolated database.

## Before sharing changes

- Review `git status --short` and stage files by path. Run `git diff --cached --check` and inspect `git diff --cached` before committing.
- Commit source code, tests, SQL migrations, fictional seeds and safe configuration examples. Commit package.json and package-lock.json together when dependencies change.
- Keep .env, Observe keys, private keys, database exports, real clinic records, generated assistant files, dependencies, build output and coverage reports local. Store dumps outside the repository. Plain SQL files are tracked for migrations, so check their contents.
- This app can send telemetry when configured with NestJS Observe credentials. Local development does not require another developer's keys.
- Group commits by purpose. Keep tests with the behavior they cover. Include setup changes in this guide and link relevant diagrams.
- Run `npm test`, `npm run test:e2e` and `npx tsc --noEmit`. Run `npm run test:db` for schema or migration changes.

## Troubleshooting

If PostgreSQL refuses the connection, check that the local server is running and the PG settings match your role. If the API returns an empty list, check which services are published. The [booking diagrams](../docs/diagrams/Booking-Core.md) describe the proposed domain model. The current API exposes the published services list. Booking, payment and authentication flows are still pending.
