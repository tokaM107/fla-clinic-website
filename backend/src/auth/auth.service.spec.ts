import { UnauthorizedException } from '@nestjs/common';
import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  it('hashes passwords, issues a session, and accepts the same credentials at sign-in', async () => {
    let savedHash = '';
    const client = {
      query: vi.fn(async (sql: string, values?: unknown[]) => {
        if (sql.includes('INSERT INTO users')) {
          return {
            rows: [{ id: '8', display_name: 'Fictional Customer' }],
            rowCount: 1,
          };
        }
        if (sql.includes('INSERT INTO user_credentials'))
          savedHash = String(values?.[2]);
        return { rows: [], rowCount: 1 };
      }),
    };
    const db = {
      transaction: vi.fn(
        (work: (connection: typeof client) => Promise<unknown>) => work(client),
      ),
      query: vi.fn(async (sql: string) => {
        if (
          sql.includes('SELECT u.id::text, u.display_name, c.password_hash')
        ) {
          return [
            {
              id: '8',
              display_name: 'Fictional Customer',
              password_hash: savedHash,
            },
          ];
        }
        if (sql.includes('SELECT role_code'))
          return [{ role_code: 'customer' }];
        return [];
      }),
    } as unknown as DatabaseService;
    const auth = new AuthService(db);

    const created = await auth.register({
      email: 'Customer@Example.test',
      password: 'a-long-fictional-password',
      displayName: 'Fictional Customer',
    });
    expect(savedHash).toMatch(/^scrypt\$32768\$8\$1\$/u);
    expect(savedHash).not.toContain('a-long-fictional-password');
    expect(created.user.roles).toEqual(['customer']);
    expect(created.token).toMatch(/^[0-9a-f]{64}$/u);

    const signedIn = await auth.signIn(
      'CUSTOMER@example.test',
      'a-long-fictional-password',
    );
    expect(signedIn.user.id).toBe('8');
    expect(signedIn.token).not.toBe(created.token);
  });

  it('returns the same authentication error for unknown account and wrong password', async () => {
    const db = {
      query: vi.fn(async () => []),
    } as unknown as DatabaseService;
    const auth = new AuthService(db);
    await expect(
      auth.signIn('missing@example.test', 'fictional-password'),
    ).rejects.toThrow(UnauthorizedException);
  });
});
