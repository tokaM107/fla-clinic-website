import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import { DatabaseService } from '../database/database.service.js';
import {
  SESSION_COOKIE,
  type AuthenticatedRequest,
  type SessionPrincipal,
} from './auth.types.js';

interface SessionRow {
  user_id: string;
  display_name: string;
  roles: string[];
}

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly db: DatabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.readCookie(request.headers.cookie, SESSION_COOKIE);
    if (!token || !/^[0-9a-f]{64}$/i.test(token)) {
      throw new UnauthorizedException({
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Sign in is required.',
      });
    }
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const rows = await this.db.query<SessionRow>(
      `SELECT u.id::text AS user_id,
              u.display_name,
              coalesce(array_agg(DISTINCT r.role_code)
                FILTER (WHERE r.role_code IS NOT NULL), ARRAY[]::text[]) AS roles
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN user_roles r ON r.user_id = u.id
       WHERE s.token_hash = $1
         AND s.revoked_at IS NULL
         AND s.expires_at > now()
       GROUP BY u.id, u.display_name
       LIMIT 1`,
      [tokenHash],
    );
    const row = rows[0];
    if (!row) {
      throw new UnauthorizedException({
        code: 'SESSION_INVALID',
        message: 'The session is invalid or expired. Sign in again.',
      });
    }
    const principal: SessionPrincipal = {
      userId: row.user_id,
      displayName: row.display_name,
      roles: row.roles,
      tokenHash,
    };
    request.principal = principal;
    return true;
  }

  private readCookie(
    header: string | undefined,
    name: string,
  ): string | undefined {
    if (!header) return undefined;
    for (const item of header.split(';')) {
      const separator = item.indexOf('=');
      if (separator < 0 || item.slice(0, separator).trim() !== name) continue;
      try {
        return decodeURIComponent(item.slice(separator + 1).trim());
      } catch {
        return undefined;
      }
    }
    return undefined;
  }
}
