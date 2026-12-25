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
        expect.stringMatching(/FROM horses\s+ORDER BY id/i),
      );
    },
  );

  afterEach(async () => {
    await app.close();
  });
});
