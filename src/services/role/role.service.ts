// src/services/role.service.ts
import { Injectable, Inject } from '@nestjs/common'; 
import type { IRoleRepository } from 'src/contracts/role-repository.interface';

@Injectable()
export class RoleService {
  constructor(
    @Inject('RoleRepository')
    private readonly roleRepo: IRoleRepository,
  ) {}

  async createRole(name: string, description?: string) {
    return this.roleRepo.create({ name, description });
  }

  async getRoleById(roleId: number) {
    return this.roleRepo.findById(roleId);
  }

  async getRoleByName(name: string) {
    return this.roleRepo.findByName(name);
  }

  async assignToSubject(subjectId: string, subjectType: string, roleId: number) {
    return this.roleRepo.assignToSubject(subjectId, subjectType, roleId);
  }

  async removeFromSubject(subjectId: string, subjectType: string, roleId: number) {
    return this.roleRepo.removeFromSubject(subjectId, subjectType, roleId);
  }

  async getRolesForSubject(subjectId: string, subjectType: string) {
    return this.roleRepo.getRolesForSubject(subjectId, subjectType);
  }

  async syncRolePermissions(roleId: number, permissionIds: number[]) {
    return this.roleRepo.syncPermissions(roleId, permissionIds);
  }
  async getPermissionsForRole(roleId: number) {
    return this.roleRepo.getPermissionsForRole(roleId, );
  }
}
