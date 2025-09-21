// src/services/authorization.service.ts
import { Injectable } from '@nestjs/common'; 
import { PermissionService } from '../permission/permission.service';
import { RoleService } from '../role/role.service';
import type { IPermissionRepository } from 'src/contracts/permission-repository.interface';
import type { IRoleRepository } from 'src/contracts/role-repository.interface';

@Injectable()
export class AuthorizationService {
  constructor(
    private readonly roleService: RoleService,
    private readonly permissionService: PermissionService,

    private readonly roleRepo: IRoleRepository,
    private readonly permissionRepo: IPermissionRepository,

  ) {}

  async hasRole(subjectId: string, subjectType: string, roleName: string) {
    const roles = await this.roleService.getRolesForSubject(subjectId, subjectType);
    return roles.some(r => r.name === roleName);
  }

  async hasPermission(subjectId: string, subjectType: string, permissionName: string) {
    return this.permissionService.can(subjectId, subjectType, permissionName);
  }
  async can(subjectId: string, subjectType: string, permissionName: string) {
    // check direct permission
    const direct = await this.permissionRepo.getPermissionsForSubject(subjectId, subjectType);
    if (direct.some(p => p.name === permissionName)) return true;

    // check through roles
    const roles = await this.roleRepo.getRolesForSubject(subjectId, subjectType);
    for (const role of roles) {
      const perms = await this.roleRepo.getPermissionsForRole(role.id);
      if (perms.some(p => p.name === permissionName)) return true;
    }
    return false;
  }

}
