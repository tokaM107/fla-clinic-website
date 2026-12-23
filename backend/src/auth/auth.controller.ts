import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService, type IssuedSession } from './auth.service.js';
import { SESSION_COOKIE, type AuthenticatedRequest } from './auth.types.js';
import { SessionAuthGuard } from './session-auth.guard.js';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const values = this.readObject(body, [
      'email',
      'password',
      'displayName',
      'phone',
    ]);
    const session = await this.auth.register({
      email: values.email,
      password: values.password,
      displayName: values.displayName,
      phone: values.phone,
    });
    this.setSessionCookie(response, session);
    return this.publicSession(session);
  }

  @Post('sign-in')
  async signIn(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ) {
    const values = this.readObject(body, ['email', 'password']);
    const session = await this.auth.signIn(values.email, values.password);
    this.setSessionCookie(response, session);
    return this.publicSession(session);
  }

  @Post('sign-out')
  @UseGuards(SessionAuthGuard)
  async signOut(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.auth.revoke(request.principal!.tokenHash);
    this.clearSessionCookie(response);
    return { signedOut: true };
  }

  @Get('me')
  @UseGuards(SessionAuthGuard)
  currentUser(@Req() request: AuthenticatedRequest) {
    const { userId, displayName, roles } = request.principal!;
    return { id: userId, displayName, roles };
  }

  private readObject(
    body: unknown,
    allowedKeys: string[],
  ): Record<string, unknown> {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return {};
    }
    const values = body as Record<string, unknown>;
    const unexpected = Object.keys(values).filter(
      (key) => !allowedKeys.includes(key),
    );
    if (unexpected.length) {
      throw new BadRequestException({
        code: 'UNEXPECTED_FIELDS',
        message: 'The request contains unsupported fields.',
        fields: unexpected,
      });
    }
    return values;
  }

  private setSessionCookie(response: Response, session: IssuedSession): void {
    const maxAge = Math.max(
      0,
      Math.floor((session.expiresAt.getTime() - Date.now()) / 1000),
    );
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=${encodeURIComponent(session.token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`,
    );
    response.setHeader('Cache-Control', 'no-store');
  }

  private clearSessionCookie(response: Response): void {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    );
    response.setHeader('Cache-Control', 'no-store');
  }

  private publicSession(session: IssuedSession) {
    return { user: session.user, expiresAt: session.expiresAt.toISOString() };
  }
}
