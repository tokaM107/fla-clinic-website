import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Client } from 'pg';
import { runner } from 'node-pg-migrate';

const action = process.argv[2];
const database = process.env.PGDATABASE || 'fla_clinic';
if (
  !['setup', 'up', 'down', 'seed'].includes(action) ||
  !/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/.test(database)
) {
  throw new Error(
    'Expected a valid local PGDATABASE and setup, up, down or seed.',
  );
}
const options = {
  schema: 'public',
  dir: 'database/migrations',
  migrationsTable: 'pgmigrations',
  direction: 'up',
  checkOrder: true,
  singleTransaction: true,
};
const target = new Client({ database });
if (
  process.env.NODE_ENV === 'production' ||
  !['localhost', '127.0.0.1', '::1'].includes(target.host) ||
  process.env.PGHOSTADDR
) {
  throw new Error('These scripts are for local development only.');
}

async function ensureDatabase() {
  const admin = new Client({ database: 'postgres' });
  await admin.connect();
  try {
    const result = await admin.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [database],
    );
    if (!result.rowCount) {
      await admin.query('CREATE DATABASE ' + admin.escapeIdentifier(database));
    }
  } finally {
    await admin.end();
  }
}

function schema(name) {
  return execFileSync(
    'pg_dump',
    [
      '--schema-only',
      '--schema=public',
      '--no-owner',
      '--no-privileges',
      '--no-comments',
      '--dbname',
      name,
    ],
    { encoding: 'utf8' },
  ).replace(/^\\(?:un)?restrict .*$/gm, '');
}

// Adopt an existing core.sql installation only when its public DDL matches.
async function baseline() {
  const scratch = 'fla_compare_' + randomUUID().replaceAll('-', '');
  await target.query('CREATE DATABASE ' + scratch);
  try {
    const sql = await readFile(
      'database/migrations/1700000000000_initial-schema.sql',
      'utf8',
    );
    const reference = new Client({ database: scratch });
    await reference.connect();
    try {
      await reference.query(sql.split('-- Down Migration')[0]);
    } finally {
      await reference.end();
    }
    if (schema(database) !== schema(scratch)) {
      throw new Error(
        'Schema differs from initial migration. Review differences before adopting it.',
      );
    }
    await runner({ ...options, dbClient: target, fake: true, count: 1 });
  } finally {
    await target.query('DROP DATABASE ' + scratch);
  }
}

if (action === 'setup') await ensureDatabase();
await target.connect();
try {
  if (action === 'seed') {
    const seeds = await Promise.all(
      ['services', 'horses', 'packages'].map((name) =>
        readFile(`database/seeds/${name}.sql`, 'utf8'),
      ),
    );
    await target.query(seeds.join('\n'));
  } else {
    const {
      rows: [state],
    } = await target.query(`
      SELECT to_regclass('public.pgmigrations') AS history,
             EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public') AS populated
    `);
    if (!state.history && state.populated) {
      if (action !== 'setup') throw new Error('Run npm run db:setup first.');
      await baseline();
    }
    if (action === 'down' && !state.history)
      throw new Error('No migration history');
    if (action === 'down') {
      const {
        rows: [last],
      } = await target.query(
        'SELECT name FROM public.pgmigrations ORDER BY id DESC LIMIT 1',
      );
      if (!last || !/^[a-zA-Z0-9_-]+$/.test(last.name))
        throw new Error('No valid migration to undo');
      const sql = await readFile(
        'database/migrations/' + last.name + '.sql',
        'utf8',
      );
      const down = sql.split(/^-- Down Migration/im)[1];
      if (!down?.replace(/--.*$/gm, '').trim())
        throw new Error('Missing Down Migration SQL');
    }
    await runner({
      ...options,
      dbClient: target,
      ...(action === 'down' ? { direction: 'down', count: 1 } : {}),
    });
  }
} finally {
  await target.end();
}
