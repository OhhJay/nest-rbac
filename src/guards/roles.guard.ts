// src/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AuthorizationService } from 'src/services/authorization/authorization.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector, private authService: AuthorizationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user; // assumes `req.user` contains { id, type } (e.g., from AuthGuard)
    if (!user) return false;

    for (const role of requiredRoles) {
      const hasRole = await this.authService.hasRole(user.id, user.type || 'user', role);
      if (hasRole) return true;
    }

    return false;
  }
}
