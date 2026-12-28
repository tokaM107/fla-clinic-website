import { DatabaseService } from '../src/database/database.service.js';
import { vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let query: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    query = vi.fn().mockResolvedValue([]);
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useValue({ query })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('exposes published horse fields publicly', async () => {
    query.mockResolvedValueOnce([{ id: '1', name_en: 'Fictional Stallion' }]);
    await request(app.getHttpServer())
      .get('/api/horses')
      .expect(200)
      .expect([{ id: '1', name_en: 'Fictional Stallion' }]);
    expect(query).toHaveBeenCalledWith(
      expect.stringMatching(/WHERE published = true/i),
    );
  });

  it('revokes the current customer session and clears the cookie when switching accounts', async () => {
    query.mockResolvedValueOnce([
      { user_id: '12', display_name: 'Customer', roles: ['customer'] },
    ]);
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-out')
      .set('Cookie', `fla_session=${'a'.repeat(64)}`)
      .expect(201);
    expect(query).toHaveBeenCalledWith(
      expect.stringMatching(/UPDATE user_sessions\s+SET revoked_at = now\(\)/i),
      [expect.stringMatching(/^[a-f0-9]{64}$/)],
    );
    expect(response.headers['set-cookie'][0]).toContain(
      'fla_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
    );
  });

  it('requires a session for customer booking reads', async () => {
    await request(app.getHttpServer()).get('/api/account/bookings').expect(401);
    expect(query).not.toHaveBeenCalled();
  });

  it('scopes customer booking reads to the identity in the session', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes('FROM user_sessions s')) {
        return [
          {
            user_id: '12',
            display_name: 'Fictional Customer',
            roles: ['customer'],
          },
        ];
      }
      if (sql.includes('FROM bookings b'))
        return [{ id: '44', status: 'requested' }];
      return [];
    });
    await request(app.getHttpServer())
      .get('/api/account/bookings')
      .set('Cookie', `fla_session=${'a'.repeat(64)}`)
      .expect(200)
      .expect([{ id: '44', status: 'requested' }]);
    expect(query).toHaveBeenCalledWith(
      expect.stringMatching(/WHERE b\.customer_id = \$1/i),
      ['12'],
    );
  });

  it('denies customer sessions from staff booking reads', async () => {
    query.mockResolvedValueOnce([
      { user_id: '12', display_name: 'Customer', roles: ['customer'] },
    ]);
    await request(app.getHttpServer())
      .get('/api/staff/bookings')
      .set('Cookie', `fla_session=${'b'.repeat(64)}`)
      .expect(403);
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('allows staff sessions to read the staff booking list', async () => {
    query.mockImplementation(async (sql: string) => {
      if (sql.includes('FROM user_sessions s')) {
        return [
          { user_id: '20', display_name: 'Fictional Staff', roles: ['staff'] },
        ];
      }
      if (sql.includes('FROM bookings b'))
        return [{ id: '44', customer_id: '12' }];
      return [];
    });
    await request(app.getHttpServer())
      .get('/api/staff/bookings')
      .set('Cookie', `fla_session=${'c'.repeat(64)}`)
      .expect(200)
      .expect([{ id: '44', customer_id: '12' }]);
    expect(query).toHaveBeenCalledWith(
      expect.not.stringMatching(/WHERE\s+b\.customer_id/i),
    );
  });

  describe('staff booking details and payment summaries', () => {
    const cookie = `fla_session=${'a'.repeat(64)}`;
    const staff = { user_id: '20', display_name: 'Staff', roles: ['staff'] };

    it.each(['/api/staff/bookings/7', '/api/staff/bookings/payments'])(
      'requires staff access for %s',
      async (path) => {
        await request(app.getHttpServer()).get(path).expect(401);
        expect(query).not.toHaveBeenCalled();
        query.mockResolvedValueOnce([{ ...staff, roles: ['customer'] }]);
        await request(app.getHttpServer())
          .get(path)
          .set('Cookie', cookie)
          .expect(403);
        expect(query).toHaveBeenCalledTimes(1);
      },
    );

    it('loads only the requested booking', async () => {
      const booking = { id: '7', horses: [], payment_status: null };
      query.mockResolvedValueOnce([staff]).mockResolvedValueOnce([booking]);
      await request(app.getHttpServer())
        .get('/api/staff/bookings/7')
        .set('Cookie', cookie)
        .expect(200)
        .expect(booking);
      expect(query).toHaveBeenNthCalledWith(
        2,
        expect.stringContaining('WHERE b.id = $1'),
        ['7'],
      );
    });

    it('returns 404 for an absent booking and 400 for a malformed ID', async () => {
      query.mockResolvedValueOnce([staff]);
      await request(app.getHttpServer())
        .get('/api/staff/bookings/7')
        .set('Cookie', cookie)
        .expect(404);
      query.mockResolvedValueOnce([staff]);
      await request(app.getHttpServer())
        .get('/api/staff/bookings/invalid')
        .set('Cookie', cookie)
        .expect(400);
      expect(query).toHaveBeenCalledTimes(3);
    });

    it('only requests payment fields for bookings with a status or saved price', async () => {
      query.mockResolvedValueOnce([{ ...staff, roles: ['system_admin'] }]);
      await request(app.getHttpServer())
        .get('/api/staff/bookings/payments')
        .set('Cookie', cookie)
        .expect(200)
        .expect([]);
      const sql = query.mock.calls[1][0] as string;
      expect(sql).toContain(
        'WHERE b.payment_status IS NOT NULL OR b.booked_total IS NOT NULL',
      );
      expect(sql).not.toMatch(/request_details|location/);
    });
  });

  describe('staff dashboard', () => {
    const path = '/api/staff/dashboard';
    const cookie = `fla_session=${'a'.repeat(64)}`;

    it('requires a session', async () => {
      await request(app.getHttpServer()).get(path).expect(401);
      expect(query).not.toHaveBeenCalled();
    });

    it('denies customers before loading clinic totals', async () => {
      query.mockResolvedValueOnce([
        { user_id: '12', display_name: 'Customer', roles: ['customer'] },
      ]);
      await request(app.getHttpServer()).get(path).set('Cookie', cookie).expect(403);
      expect(query).toHaveBeenCalledTimes(1);
    });

    it.each(['staff', 'system_admin'])('allows %s to read the summary', async (role) => {
      const summary = {
        horse_count: 2,
        customer_count: 1,
        booking_count: 0,
        recent_bookings: [],
      };
      query
        .mockResolvedValueOnce([
          { user_id: '20', display_name: 'Staff', roles: [role] },
        ])
        .mockResolvedValueOnce([summary]);
      await request(app.getHttpServer())
        .get(path)
        .set('Cookie', cookie)
        .expect(200)
        .expect(summary);
    });
  });

  it('requires a customer session to create a booking', async () => {
    await request(app.getHttpServer())
      .post('/api/bookings')
      .send({ serviceId: '1', schedule: { kind: 'request' } })
      .expect(401);
  });

  it('requires a session to read staff horses', async () => {
    await request(app.getHttpServer()).get('/api/staff/horses').expect(401);

    expect(query).not.toHaveBeenCalled();
  });

  it('denies customers access to staff horses', async () => {
    query.mockResolvedValueOnce([
      { user_id: '12', display_name: 'Customer', roles: ['customer'] },
    ]);

    await request(app.getHttpServer())
      .get('/api/staff/horses')
      .set('Cookie', `fla_session=${'a'.repeat(64)}`)
      .expect(403);

    expect(query).toHaveBeenCalledTimes(1);
  });

  it.each(['staff', 'system_admin'])(
    'allows %s to read unpublished horses',
    async (role) => {
      const horse = {
        id: '1',
        name_ar: 'برق',
        name_en: 'Barq',
        horse_type: 'stallion',
        breed: 'Arabian',
        color: 'Grey',
        ownership: 'clinic',
        published: false,
      };

      query
        .mockResolvedValueOnce([
          { user_id: '20', display_name: 'Staff', roles: [role] },
        ])
        .mockResolvedValueOnce([horse]);

      await request(app.getHttpServer())
        .get('/api/staff/horses')
        .set('Cookie', `fla_session=${'b'.repeat(64)}`)
        .expect(200)
        .expect([horse]);

      expect(query).toHaveBeenNthCalledWith(
        2,
        expect.stringMatching(/labels\s+FROM staff_horse_display\s+ORDER BY id/i),
      );
    },
  );

  describe('staff horse details', () => {
    const path = '/api/staff/horses/7';
    const cookie = `fla_session=${'a'.repeat(64)}`;

    it('denies a customer before starting a horse update', async () => {
      query.mockResolvedValueOnce([
        { user_id: '12', display_name: 'Customer', roles: ['customer'] },
      ]);
      await request(app.getHttpServer())
        .patch(path)
        .set('Cookie', cookie)
        .send({ sire_id: '2' })
        .expect(403);
      expect(query).toHaveBeenCalledTimes(1);
    });

    it('rejects ownership changes and malformed parent IDs', async () => {
      const staff = { user_id: '20', display_name: 'Staff', roles: ['staff'] };
      query.mockResolvedValueOnce([staff]).mockResolvedValueOnce([staff]);
      await request(app.getHttpServer())
        .patch(path)
        .set('Cookie', cookie)
        .send({ ownership: 'customer' })
        .expect(400);
      await request(app.getHttpServer())
        .patch(path)
        .set('Cookie', cookie)
        .send({ dam_id: '9223372036854775808' })
        .expect(400)
        .expect(({ body }) => expect(body.code).toBe('invalidDam'));
      expect(query).toHaveBeenCalledTimes(2);
    });

    it('requires a session', async () => {
      await request(app.getHttpServer()).get(path).expect(401);
      expect(query).not.toHaveBeenCalled();
    });

    it('denies customers before reading the horse', async () => {
      query.mockResolvedValueOnce([
        { user_id: '12', display_name: 'Customer', roles: ['customer'] },
      ]);

      await request(app.getHttpServer())
        .get(path)
        .set('Cookie', cookie)
        .expect(403);
      expect(query).toHaveBeenCalledTimes(1);
    });

    it.each([
      {
        role: 'staff',
        ownership: 'customer',
        owner_id: '12',
        owner_name: 'Sara',
      },
      {
        role: 'system_admin',
        ownership: 'clinic',
        owner_id: null,
        owner_name: null,
      },
    ])(
      'allows $role to read a $ownership horse',
      async ({ role, ...owner }) => {
        const horse = { id: '7', published: false, ...owner };
        query
          .mockResolvedValueOnce([
            { user_id: '20', display_name: 'Staff', roles: [role] },
          ])
          .mockResolvedValueOnce([horse]);

        await request(app.getHttpServer())
          .get(path)
          .set('Cookie', cookie)
          .expect(200)
          .expect(horse);

        expect(query).toHaveBeenNthCalledWith(
          2,
          expect.stringMatching(
            /LEFT JOIN users u\s+ON h\.ownership = 'customer' AND u\.id = h\.owner_id\s+WHERE h\.id = \$1/,
          ),
          ['7'],
        );
      },
    );

    it('returns 404 for a missing horse', async () => {
      query.mockResolvedValueOnce([
        { user_id: '20', display_name: 'Staff', roles: ['staff'] },
      ]);
      await request(app.getHttpServer())
        .get(path)
        .set('Cookie', cookie)
        .expect(404);
    });

    it.each(['abc', '0', '9223372036854775808'])(
      'rejects invalid ID %s',
      async (id) => {
        query.mockResolvedValueOnce([
          { user_id: '20', display_name: 'Staff', roles: ['staff'] },
        ]);
        await request(app.getHttpServer())
          .get(`/api/staff/horses/${id}`)
          .set('Cookie', cookie)
          .expect(400);
        expect(query).toHaveBeenCalledTimes(1);
      },
    );
  });

it('requires a session to read staff customers', async () => {
  await request(app.getHttpServer())
    .get('/api/staff/customers')
    .expect(401);

  expect(query).not.toHaveBeenCalled();
});

it('denies customers access to the staff customer list', async () => {
  query.mockResolvedValueOnce([
    { user_id: '12', display_name: 'Customer', roles: ['customer'] },
  ]);

  await request(app.getHttpServer())
    .get('/api/staff/customers')
    .set('Cookie', `fla_session=${'a'.repeat(64)}`)
    .expect(403);

  expect(query).toHaveBeenCalledTimes(1);
});

it.each(['staff', 'system_admin'])(
  'allows %s to read the customer list',
  async (role) => {
    const customer = { id: '12', display_name: 'Sara', horse_count: 0 };

    query
      .mockResolvedValueOnce([
        { user_id: '20', display_name: 'Staff', roles: [role] },
      ])
      .mockResolvedValueOnce([customer]);

    await request(app.getHttpServer())
      .get('/api/staff/customers')
      .set('Cookie', `fla_session=${'b'.repeat(64)}`)
      .expect(200)
      .expect([customer]);

    expect(query).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("WHERE r.role_code = 'customer'"),
    );
  },
);
it('requires a session to read customer details', async () => {
  await request(app.getHttpServer())
    .get('/api/staff/customers/12')
    .expect(401);

  expect(query).not.toHaveBeenCalled();
});

it('denies a customer access to another customer’s details', async () => {
  query.mockResolvedValueOnce([
    { user_id: '15', display_name: 'Mariam', roles: ['customer'] },
  ]);

  await request(app.getHttpServer())
    .get('/api/staff/customers/12')
    .set('Cookie', `fla_session=${'a'.repeat(64)}`)
    .expect(403);

  expect(query).toHaveBeenCalledTimes(1);
});

it.each(['staff', 'system_admin'])(
  'allows %s to read a customer with no horses',
  async (role) => {
    const customer = { id: '15', display_name: 'Mariam', horses: [] };

    query
      .mockResolvedValueOnce([
        { user_id: '20', display_name: 'Staff', roles: [role] },
      ])
      .mockResolvedValueOnce([customer]);

    await request(app.getHttpServer())
      .get('/api/staff/customers/15')
      .set('Cookie', `fla_session=${'b'.repeat(64)}`)
      .expect(200)
      .expect(customer);

    expect(query).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining("h.owner_id = u.id AND h.ownership = 'customer'"),
      ['15'],
    );
  },
);


  afterEach(async () => {
    await app.close();
  });
});
