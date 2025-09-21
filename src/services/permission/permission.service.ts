// src/services/permission.service.ts
import { Injectable, Inject } from '@nestjs/common'; 
import type { IPermissionRepository } from 'src/contracts/permission-repository.interface';
@Injectable()
export class PermissionService {
  constructor(
    @Inject('PermissionRepository')
    private readonly permissionRepo: IPermissionRepository,
  ) {}

  async createPermission(name: string, description?: string, moduleId?: number) {
    return this.permissionRepo.create({ name, description, moduleId });
  }

  async getPermissionById(permissionId: number) {
    return this.permissionRepo.findById(permissionId);
  }

  async getPermissionByName(name: string, moduleName?: string) {
    return this.permissionRepo.findByName(name, moduleName);
  }

  async assignPermissionToRole(roleId: number, permissionId: number) {
    return this.permissionRepo.assignToRole(roleId, permissionId);
  }

  async can(subjectId: string, subjectType: string, permissionName: string) {
    return this.permissionRepo.subjectHasPermission(subjectId, subjectType, permissionName);
  }

  async getPermissionsForSubject(subjectId: string, subjectType: string) {
    return this.permissionRepo.getPermissionsForSubject(subjectId, subjectType);
  }
  async assignToSubject(subjectId: string, subjectType: string ,permissionId:number) {
    return this.permissionRepo.assignToSubject(permissionId,subjectId,subjectType);
  }

  async syncSubjectPermissions(subjectId: string, subjectType: string, permissionIds: number[]) {
    return this.permissionRepo.syncSubjectPermissions(subjectId, subjectType, permissionIds);
  }
}
