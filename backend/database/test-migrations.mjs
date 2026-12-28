import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, readdir, rm } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from 'pg';

const database = 'fla_test_' + randomUUID().replaceAll('-', '');
const restoreDatabase = 'fla_restore_test_' + randomUUID().replaceAll('-', '');
const backupFile = join(tmpdir(), database + '.dump');
const admin = new Client({ database: 'postgres' });
assert.ok(
  ['localhost', '127.0.0.1', '::1'].includes(admin.host) &&
    !process.env.PGHOSTADDR,
);
const run = (action) =>
  execFileSync(process.execPath, ['database/manage.mjs', action], {
    env: { ...process.env, PGDATABASE: database },
    stdio: ['ignore', 'ignore', 'pipe'],
  });

const assertBookingStatusConstraint = async (db) => {
  await db.query('BEGIN');
  try {
    const user = await db.query(
      "INSERT INTO users(auth_identity_id, display_name) VALUES ('status-test','Status test') RETURNING id",
    );
    await db.query(
      "INSERT INTO user_roles(user_id, role_code) VALUES ($1, 'customer')",
      [user.rows[0].id],
    );
    const service = await db.query(
      "INSERT INTO services(name_ar, name_en) VALUES ('Status test', 'Status test') RETURNING id",
    );
    await assert.rejects(
      db.query(
        "INSERT INTO bookings(customer_id, service_id, booking_method, status) VALUES ($1, $2, 'request', 'invalid')",
        [user.rows[0].id, service.rows[0].id],
      ),
      (error) => error.code === '23514',
    );
  } finally {
    await db.query('ROLLBACK');
  }
};

const assertBookingConfirmationAudit = async (db) => {
  await db.query('BEGIN');
  try {
    const customer = await db.query(
      "INSERT INTO users(auth_identity_id, display_name) VALUES ('booking-customer-test','Booking customer') RETURNING id",
    );
    const staff = await db.query(
      "INSERT INTO users(auth_identity_id, display_name) VALUES ('booking-staff-test','Booking staff') RETURNING id",
    );
    await db.query(
      "INSERT INTO user_roles(user_id, role_code) VALUES ($1, 'customer'), ($2, 'staff')",
      [customer.rows[0].id, staff.rows[0].id],
    );
    const service = await db.query(
      "INSERT INTO services(name_ar, name_en) VALUES ('Demo service', 'Demo service') RETURNING id",
    );
    const booking = await db.query(
      "INSERT INTO bookings(customer_id, service_id, booking_method) VALUES ($1, $2, 'request') RETURNING id",
      [customer.rows[0].id, service.rows[0].id],
    );
    const confirmation = await db.query(
      `WITH changed AS (
         UPDATE bookings SET status = 'confirmed'
         WHERE id = $1 AND status = 'requested'
         RETURNING id, status
       )
       INSERT INTO booking_status_history(booking_id, actor_id, from_status, to_status)
       SELECT id, $2, 'requested', status FROM changed
       RETURNING booking_id::text AS id, to_status AS status`,
      [booking.rows[0].id, staff.rows[0].id],
    );
    assert.deepEqual(confirmation.rows, [
      { id: String(booking.rows[0].id), status: 'confirmed' },
    ]);
    assert.equal(
      (
        await db.query(
          'SELECT count(*)::int AS count FROM booking_status_history WHERE booking_id = $1 AND actor_id = $2',
          [booking.rows[0].id, staff.rows[0].id],
        )
      ).rows[0].count,
      1,
    );
  } finally {
    await db.query('ROLLBACK');
  }
};

await admin.connect();
try {
  await admin.query('CREATE DATABASE ' + database);
  const db = new Client({ database });
  try {
    await db.connect();
    const initial = await readFile(
      'database/migrations/1700000000000_initial-schema.sql',
      'utf8',
    );
    await db.query(initial.split('-- Down Migration')[0]);
    await db.query(await readFile('database/check.sql', 'utf8'));
    await db.query(await readFile('database/seeds/services.sql', 'utf8'));

    // Simulate a pre-migration installation in this disposable database.
    await db.query('CREATE TABLE unexpected(id int)');
    assert.throws(() => run('setup'), /Schema differs/);
    await db.query('DROP TABLE unexpected');
    run('setup');
    run('up');
    await assertBookingStatusConstraint(db);
    await assertBookingConfirmationAudit(db);
    run('seed');
    run('seed');
    await db.query(await readFile('database/check-horses.sql', 'utf8'));

    await admin.query('CREATE DATABASE ' + restoreDatabase);
    try {
      execFileSync(
        'pg_dump',
        ['--format=custom', '--no-owner', '--file', backupFile, database],
        { env: process.env, stdio: ['ignore', 'ignore', 'pipe'] },
      );
      execFileSync(
        'pg_restore',
        [
          '--no-owner',
          '--no-privileges',
          '--dbname',
          restoreDatabase,
          backupFile,
        ],
        { env: process.env, stdio: ['ignore', 'ignore', 'pipe'] },
      );
      const restored = new Client({ database: restoreDatabase });
      try {
        await restored.connect();
        assert.equal((await restored.query('SELECT * FROM horses')).rowCount, 5);
        assert.equal(
          (await restored.query('SELECT * FROM services WHERE published')).rowCount,
          2,
        );
      } finally {
        await restored.end();
      }
    } finally {
      await admin.query('DROP DATABASE ' + restoreDatabase);
      await rm(backupFile, { force: true });
    }

    const files = (await readdir('database/migrations')).filter((name) =>
      name.endsWith('.sql'),
    );
    assert.equal((await db.query('SELECT * FROM pgmigrations')).rowCount, files.length);
    assert.equal(
      (
        await db.query(
          'SELECT * FROM services WHERE published AND name_en LIKE $$%(demo)$$',
        )
      ).rowCount,
      2,
    );
    if (files.length === 1)
      assert.throws(() => run('down'), /cannot be rolled back/);

    // Reset only this isolated test schema to check a fresh installation path.
    await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
    run('setup');
    run('up');
    await assertBookingStatusConstraint(db);
    await assertBookingConfirmationAudit(db);
    assert.equal((await db.query('SELECT * FROM pgmigrations')).rowCount, files.length);
    console.log(
      'Fresh setup, checks, booking status and confirmation audit, seeds, backup restore, drift refusal and rollback guard passed.',
    );
  } finally {
    await db.end();
    await admin.query('DROP DATABASE ' + database);
  }
} finally {
  await admin.end();
}
