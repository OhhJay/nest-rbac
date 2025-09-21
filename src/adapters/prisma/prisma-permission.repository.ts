// src/adapters/prisma/prisma-permission.repository.ts
import { PrismaClient } from '@prisma/client';
import { IPermissionRepository } from '../../contracts/permission-repository.interface';

export class PrismaPermissionRepository implements IPermissionRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: number) {
    return this.prisma.permission.findUnique({ where: { id } });
  }

  async findByName(name: string, moduleName?: string) {
    return this.prisma.permission.findFirst({
      where: { name, module: moduleName ? { name: moduleName } : undefined },
    });
  }

  async create(data: { name: string; description?: string; moduleId?: number }) {
    return this.prisma.permission.create({ data });
  }

  async assignToRole(roleId: number, permissionId: number) {
    return this.prisma.permissionToRole.create({
      data: { roleId, permissionId },
    });
  }
  
  async assignToSubject( permissionId: number, subjectId: string, subjectType: string) {
    return this.prisma.subjectPermission.create({
      data: { permissionId,subjectId,subjectType,isActive:1 },
    });
  }

  async subjectHasPermission(subjectId: string, subjectType: string, permissionName: string) {
    const count = await this.prisma.subjectPermission.count({
      where: {
        subjectId,
        subjectType,
        isActive: 1,
        permission: { name: permissionName },
      },
    });
    return count > 0 ? 1: 0;
  }

  async getPermissionsForSubject(subjectId: string, subjectType: string) {
    return this.prisma.subjectPermission.findMany({
      where: { subjectId, subjectType, isActive: 1 },
      include: { permission: true },
    });
  }

  async syncSubjectPermissions(subjectId: string, subjectType: string, permissionIds: number[]) {
    const current = await this.prisma.subjectPermission.findMany({ where: { subjectId, subjectType } });
    const currentIds = current.map(p => p.permissionId);

    // Add missing
    const toAdd = permissionIds.filter(id => !currentIds.includes(id));
    if (toAdd.length) {
      await this.prisma.subjectPermission.createMany({
        data: toAdd.map(permissionId => ({ subjectId, subjectType, permissionId, isActive: 1 })),
        skipDuplicates: true,
      });
    }

    // Remove extra
    const toRemove = currentIds.filter(id => !permissionIds.includes(id));
    if (toRemove.length) {
      await this.prisma.subjectPermission.deleteMany({
        where: { subjectId, subjectType, permissionId: { in: toRemove } },
      });
    }
  }
}
