import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, type Role } from '../decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No roles required, allow access
    }

    const request = context.switchToHttp().getRequest<{
      user?: { role: Role };
    }>();

    if (!request.user) {
      throw new UnauthorizedException('Debes iniciar sesión');
    }

    if (!requiredRoles.includes(request.user.role)) {
      throw new ForbiddenException(
        'No tienes permiso para realizar esta operación',
      );
    }

    return true; // User has the required role, allow access
  }
}
