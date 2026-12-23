import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { vi } from 'vitest';
import { DatabaseService } from '../database/database.service.js';
import type { AuthenticatedRequest } from './auth.types.js';
import { SessionAuthGuard } from './session-auth.guard.js';

function context(request: Partial<AuthenticatedRequest>): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('SessionAuthGuard', () => {
  it('rejects a request without a session cookie', async () => {
    const query = vi.fn();
    const db = { query } as unknown as DatabaseService;
    const guard = new SessionAuthGuard(db);
    await expect(guard.canActivate(context({ headers: {} }))).rejects.toThrow(
      UnauthorizedException,
    );
    expect(query).not.toHaveBeenCalled();
  });

  it('resolves a valid opaque session and attaches its current roles', async () => {
    const token = 'a'.repeat(64);
    const db = {
      query: vi.fn().mockResolvedValue([
        {
          user_id: '12',
          display_name: 'Fictional Staff',
          roles: ['staff'],
        },
      ]),
    } as unknown as DatabaseService;
    const guard = new SessionAuthGuard(db);
    const request = {
      headers: { cookie: `other=value; fla_session=${token}` },
    } as Partial<AuthenticatedRequest>;
    expect(await guard.canActivate(context(request))).toBe(true);
    expect(request.principal).toMatchObject({
      userId: '12',
      displayName: 'Fictional Staff',
      roles: ['staff'],
      tokenHash: createHash('sha256').update(token).digest('hex'),
    });
  });
});
