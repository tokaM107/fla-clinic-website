import type { Request } from 'express';

export interface SessionPrincipal {
  userId: string;
  displayName: string;
  roles: string[];
  tokenHash: string;
}

export interface AuthenticatedRequest extends Request {
  principal?: SessionPrincipal;
}

export const SESSION_COOKIE = 'fla_session';
