import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { Client } from 'pg';

const database = 'fla_test_' + randomUUID().replaceAll('-', '');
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
      "INSERT INTO services(slug, name_ar, name_en) VALUES ('status-test', 'اختبار', 'Status test') RETURNING id",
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
    await db.query("INSERT INTO services (name_ar, name_en) VALUES ('خدمة قديمة', 'Legacy service')");
    // Simulate a pre-migration installation in this disposable database.
    await db.query('CREATE TABLE unexpected(id int)');
    assert.throws(() => run('setup'), /Schema differs/);
    await db.query('DROP TABLE unexpected');
    run('setup');
    run('up');
    await assertBookingStatusConstraint(db);
    run('seed');
    run('seed');
    await db.query(await readFile('database/check-horses.sql', 'utf8'));
    const files = (await readdir('database/migrations')).filter((name) =>
      name.endsWith('.sql'),
    );

    assert.equal(
      (await db.query('SELECT * FROM pgmigrations')).rowCount,
      files.length,
    );
    assert.equal((await db.query(
      "SELECT count(*)::int AS count FROM services WHERE NOT published AND catalogue_price_note IS NOT NULL",
    )).rows[0].count, 12);
    assert.equal((await db.query(
      "SELECT slug FROM services WHERE name_en = 'Legacy service'",
    )).rows[0].slug.startsWith('service-'), true);
    if (files.length === 1)
      assert.throws(() => run('down'), /cannot be rolled back/);
    // Reset only this isolated test schema to check the fresh installation path.
    await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
    run('setup');
    run('up');
    await assertBookingStatusConstraint(db);
    assert.equal(
      (await db.query('SELECT * FROM pgmigrations')).rowCount,
      files.length,
    );
    console.log(
      'Fresh setup, checks, seeds, drift refusal, baseline and rollback guard passed.',
    );
  } finally {
    await db.end();
    await admin.query('DROP DATABASE ' + database);
  }
} finally {
  await admin.end();
}
