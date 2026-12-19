import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  createHash,
  timingSafeEqual,
} from 'node:crypto';
import { DatabaseService } from '../database/database.service.js';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const KEY_BYTES = 64;
const SCRYPT_OPTIONS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const DUMMY_SALT = Buffer.from('clinic-fla-unknown-login-salt');

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_BYTES, SCRYPT_OPTIONS, (error, key) => {
      if (error) reject(error);
      else resolve(key as Buffer);
    });
  });
}

interface AuthUser {
  id: string;
  display_name: string;
}

interface CredentialRow extends AuthUser {
  password_hash: string;
}

export interface IssuedSession {
  token: string;
  expiresAt: Date;
  user: { id: string; displayName: string; roles: string[] };
}

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService) {}

  async register(input: {
    email: unknown;
    password: unknown;
    displayName: unknown;
    phone?: unknown;
  }): Promise<IssuedSession> {
    const email = this.normalizeEmail(input.email);
    const displayName = this.validateDisplayName(input.displayName);
    const password = this.validatePassword(input.password);
    const phone = this.validatePhone(input.phone);
    const passwordHash = await this.hashPassword(password);
    const identityId = `local:${randomUUID()}`;

    let user: AuthUser;
    try {
      user = await this.db.transaction(async (client) => {
        const { rows } = await client.query<AuthUser>(
          `INSERT INTO users(auth_identity_id, display_name, email, phone)
           VALUES ($1, $2, $3, $4)
           RETURNING id::text, display_name`,
          [identityId, displayName, email, phone],
        );
        const created = rows[0];
        await client.query(
          "INSERT INTO user_roles(user_id, role_code) VALUES ($1, 'customer')",
          [created.id],
        );
        await client.query(
          'INSERT INTO user_credentials(user_id, login_id, password_hash) VALUES ($1, $2, $3)',
          [created.id, email, passwordHash],
        );
        return created;
      });
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException({
          code: 'ACCOUNT_ALREADY_EXISTS',
          message: 'An account with this email already exists.',
        });
      }
      throw error;
    }

    return this.issueSession(user);
  }

  async signIn(loginId: unknown, rawPassword: unknown): Promise<IssuedSession> {
    const email = this.normalizeEmail(loginId, false);
    if (typeof rawPassword !== 'string' || rawPassword.length > 1024) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Email or password is incorrect.',
      });
    }

    const rows = await this.db.query<CredentialRow>(
      `SELECT u.id::text, u.display_name, c.password_hash
       FROM user_credentials c
       JOIN users u ON u.id = c.user_id
       WHERE lower(c.login_id) = lower($1)
       LIMIT 1`,
      [email],
    );
    const credential = rows[0];
    const verified = await this.verifyPassword(
      rawPassword,
      credential?.password_hash,
    );
    if (!credential || !verified) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Email or password is incorrect.',
      });
    }
    return this.issueSession(credential);
  }

  async revoke(tokenHash: string): Promise<void> {
    await this.db.query(
      `UPDATE user_sessions
       SET revoked_at = now()
       WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash],
    );
  }

  private async issueSession(user: AuthUser): Promise<IssuedSession> {
    const token = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await this.db.query(
      'INSERT INTO user_sessions(token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
      [tokenHash, user.id, expiresAt],
    );
    const roleRows = await this.db.query<{ role_code: string }>(
      'SELECT role_code FROM user_roles WHERE user_id = $1 ORDER BY role_code',
      [user.id],
    );
    return {
      token,
      expiresAt,
      user: {
        id: user.id,
        displayName: user.display_name,
        roles: roleRows.map(({ role_code }) => role_code),
      },
    };
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await deriveKey(password, salt);
    return `scrypt$32768$8$1$${salt.toString('hex')}$${key.toString('hex')}`;
  }

  private async verifyPassword(
    password: string,
    encodedHash?: string,
  ): Promise<boolean> {
    const parts = encodedHash?.split('$');
    const wellFormed =
      parts?.length === 6 &&
      parts[0] === 'scrypt' &&
      parts[1] === '32768' &&
      parts[2] === '8' &&
      parts[3] === '1' &&
      /^[0-9a-f]{32}$/i.test(parts[4]) &&
      /^[0-9a-f]{128}$/i.test(parts[5]);
    const salt = wellFormed ? Buffer.from(parts[4], 'hex') : DUMMY_SALT;
    const expected = wellFormed
      ? Buffer.from(parts[5], 'hex')
      : Buffer.alloc(KEY_BYTES);
    const actual = await deriveKey(password, salt);
    const matches = timingSafeEqual(actual, expected);
    return Boolean(wellFormed && matches);
  }

  private normalizeEmail(value: unknown, strict = true): string {
    if (typeof value !== 'string') {
      if (!strict) return '';
      throw new BadRequestException({
        code: 'INVALID_EMAIL',
        message: 'A valid email is required.',
      });
    }
    const email = value.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) {
      if (!strict) return '';
      throw new BadRequestException({
        code: 'INVALID_EMAIL',
        message: 'A valid email is required.',
      });
    }
    return email;
  }

  private validateDisplayName(value: unknown): string {
    if (
      typeof value !== 'string' ||
      !value.trim() ||
      value.trim().length > 120
    ) {
      throw new BadRequestException({
        code: 'INVALID_DISPLAY_NAME',
        message: 'Display name must contain 1 to 120 characters.',
      });
    }
    return value.trim();
  }

  private validatePassword(value: unknown): string {
    if (typeof value !== 'string' || value.length < 12 || value.length > 1024) {
      throw new BadRequestException({
        code: 'INVALID_PASSWORD',
        message: 'Password must contain 12 to 1024 characters.',
      });
    }
    return value;
  }

  private validatePhone(value: unknown): string | null {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string' || value.trim().length > 40) {
      throw new BadRequestException({
        code: 'INVALID_PHONE',
        message: 'Phone must contain no more than 40 characters.',
      });
    }
    return value.trim();
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    );
  }
}
