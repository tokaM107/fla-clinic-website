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

Open http://localhost:3000/api/services (or your configured PORT). An empty array is normal before seeding.

## Provisional booking and horse APIs

- `POST /api/bookings` creates a signed-in customer's request with status `requested`. `POST /api/staff/bookings/:bookingId/confirm` allows a signed-in `staff` or `system_admin` session to confirm a request once. The status update is recorded in `booking_status_history`. This is a provisional coarse role check; the project team still needs to define the three administrative permission levels (OQ-06).
- `GET /api/horses?type=stallion|mare` lists only published display fields. `GET /api/horses/:horseId` returns a published profile, visible published relatives, achievements, and up to five pedigree generations. Private or unpublished horses are not returned.
- `GET /api/account/horses` returns only the signed-in customer's registered horses. `GET /api/staff/horses` returns clinic catalogue records to staff. `POST /api/staff/horses` creates an unpublished clinic record; `PUT /api/staff/horses/:horseId` validates parent types and updates clinic-owned records. Customer-owned records are not editable through these routes.
- Mare-specific catalogue fields include status, embryo-transfer role, and production notes. Achievement records support Arabic/English titles and organizing bodies. No horse image, owner-private note, or publication-consent data is included in public responses.

The website preview uses clearly labeled fictional local records. Production catalogue content, media, and publication permissions still require clinic approval. The appointment slot check remains limited to open/unused 15-minute slots; service association and configured working hours are not enforced.

## Local sample data

Run `npm run db:seed` from `backend` to apply pending migrations and add fictional records.

- Two published services are visible through the services API with booking disabled. The seed skips matching English names.
- Three stallions and two mares belong to the clinic and start unpublished. Their consent and publication fields are empty. The seed skips clinic horses with the same English name and birth date. Changing either value can cause the next run to recreate the original example.

Run the command twice and check the results in PostgreSQL. On a fresh database the counts should stay at three stallions and two mares.

```sql
SELECT horse_type, count(*)
FROM horses
WHERE ownership = 'clinic' AND NOT published
GROUP BY horse_type;
```

## Horse publication

Staff can edit clinic-owned horse records through `PATCH /api/staff/horses/:id`.
The editor accepts direct sire and dam IDs and checks parent type and pedigree
cycles before saving. The staff detail response includes up to five ancestor
generations. Mare fields are optional for existing records and restricted to
mares. Ownership and publication are managed separately from these edits.

`owner_id` identifies the customer who owns a horse and stays null for clinic horses. The proposed admin action approves and publishes in one step. After verifying permissions and owner consent, the application should set `published_by` to the acting user's ID, record `published_at` and set `published` to true in one update. Ownership stays unchanged.

The database requires `owner_consent_at` and both publication fields for visible horses. Hiding a listing can preserve its last publisher and timestamp. The migration stops if legacy approvals or published listings need review. Verify those records before migrating. Rollback also stops if it would erase publication history.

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

## Automated checks

The frontend and backend workflows run on pushes to `main` and on pull requests targeting `main`, `feature/staff-dashboard-shell` or `feature/staff-horse-list`. After merging the CI setup, update the dashboard branch from `main`, then update the horse list branch from the dashboard branch. Each stacked PR needs its workflow on the base branch.

## PostgreSQL backups

Run from `backend` and explicitly choose the source database.

```sh
PGDATABASE=fla_clinic_staging npm run db:backup
```

Local dumps belong in the ignored backups directory. For recovery testing, restore into a new database with `pg_restore --exit-on-error --no-owner -d fla_clinic_restore_test <backup-file>`. Verify the schema, migration history and sample counts.

### Offsite backups using Cloudflare R2

**Status (24 December 2026)** — R2 is the selected backup storage option for the staging setup. The backup script and encrypted archive validation were tested locally. Cloudflare requires a payment method to activate R2, so account activation and bucket creation are pending the clinic or team's authorized billing details. Live uploads, cloud recovery verification and the daily scheduled job are pending. Local staging and backup tests can continue in the meantime.

For local setup, install PostgreSQL client tools, age and AWS CLI. On macOS, `brew install age awscli` installs the latter two. The PostgreSQL client must be compatible with the source database.

1. In the [R2 dashboard](https://dash.cloudflare.com/), activate R2 and create a private Standard bucket such as `fla-clinic-staging-backups`. Production should use a separate approved bucket and credentials.
2. Create an R2 API token with Object Read & Write permissions scoped to that bucket. Save the access key and secret using `aws configure --profile fla-r2`. Use region `auto`. Keep credentials outside the repository.
3. Generate a recovery key using `age-keygen -o ~/.fla-backup-recovery.key`. Store the private key securely with the person responsible for recovery, in a separate protected location. Record the public recipient printed by age-keygen. The backup job only needs the public recipient.
4. Export the configuration in the shell or in the scheduler's environment.

```sh
export AWS_PROFILE=fla-r2
export R2_ENDPOINT=https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com
export R2_BUCKET=fla-clinic-staging-backups
export BACKUP_AGE_RECIPIENT=age1YOUR_PUBLIC_RECIPIENT
PGDATABASE=fla_clinic_staging npm run db:backup:r2
```

The upload command streams the custom-format dump through age and uploads only encrypted output. It deletes the temporary encrypted file on exit. PostgreSQL connection variables and the AWS profile are read from the process environment. npm does not automatically load these settings from .env.

Verify recovery by downloading the object's full key with the configured profile, decrypting it and restoring to a fresh local test database.

```sh
umask 077
mkdir -p backups
aws s3 cp "s3://$R2_BUCKET/postgres/fla_clinic_staging/OBJECT_NAME.backup.age" backups/recovery.backup.age --endpoint-url "$R2_ENDPOINT" --region auto
age --decrypt -i ~/.fla-backup-recovery.key -o backups/recovery.backup backups/recovery.backup.age
createdb fla_clinic_restore_test
pg_restore --exit-on-error --no-owner -d fla_clinic_restore_test backups/recovery.backup
```

The proposed schedule is daily at 02:00 server time with 30-day expiration on the relevant staging bucket prefix. After hosting is confirmed, configure the server scheduler to run `npm run db:backup:r2` from backend with the correct PG and R2 environment. Check the scheduler's exit status, monitor failures and regularly verify a downloaded restore. Set the lifecycle rule in the R2 dashboard after the team agrees the retention period. Production data location and retention must follow confirmed clinic requirements. Actual R2 activation, upload verification and remote scheduling require the team's account and hosting settings.
