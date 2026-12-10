import { SetMetadata } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth.service.js';

export const ROLES_KEY = 'roles';

export type Role = AuthenticatedUser['role'];

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
