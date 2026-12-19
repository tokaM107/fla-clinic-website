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

## Pull team updates

Stop the dev server first. From backend on the shared branch, run

```sh
git pull --ff-only
npm run db:sync
npm run start:dev
```

db:sync installs locked dependencies with npm ci and runs db:setup. Setup creates the database when absent and applies pending SQL files. For an existing core.sql installation, it compares public schema definitions with a temporary reference using pg_dump before recording the initial migration. If they differ, back up the database and reconcile the differences before retrying.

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
