import { BadRequestException } from '@nestjs/common';
import type { Response } from 'express';
import { vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';

it('sets an HttpOnly session cookie and does not return the opaque token in JSON', async () => {
  const session = {
    token: 'a'.repeat(64),
    expiresAt: new Date(Date.now() + 60_000),
    user: { id: '1', displayName: 'Fictional Customer', roles: ['customer'] },
  };
  const auth = {
    signIn: vi.fn().mockResolvedValue(session),
  } as unknown as AuthService;
  const controller = new AuthController(auth);
  const setHeader = vi.fn();
  const response = { setHeader } as unknown as Response;

  const result = await controller.signIn(
    { email: 'person@example.test', password: 'password' },
    response,
  );
  expect(result).toEqual({
    user: session.user,
    expiresAt: session.expiresAt.toISOString(),
  });
  expect(JSON.stringify(result)).not.toContain(session.token);
  expect(setHeader).toHaveBeenCalledWith(
    'Set-Cookie',
    expect.stringMatching(
      /^fla_session=[a-f0-9]{64}; Path=\/; HttpOnly; SameSite=Lax;/u,
    ),
  );
  expect(setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store');
});

it('rejects unsupported sign-in request fields', async () => {
  const controller = new AuthController({} as AuthService);
  await expect(
    controller.signIn(
      { email: 'person@example.test', password: 'secret', role: 'staff' },
      {} as Response,
    ),
  ).rejects.toThrow(BadRequestException);
});
