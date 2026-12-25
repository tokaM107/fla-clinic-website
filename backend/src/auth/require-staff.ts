import { ForbiddenException } from '@nestjs/common';
import type { AuthenticatedRequest } from './auth.types.js';

export function requireStaff(request: AuthenticatedRequest) {
  const roles = request.principal?.roles;
  if (!roles?.includes('staff') && !roles?.includes('system_admin')) {
    throw new ForbiddenException('Staff access required');
  }
}
