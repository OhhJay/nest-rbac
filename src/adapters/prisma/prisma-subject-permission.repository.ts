// src/adapters/prisma/prisma-subject-permission.repository.ts
import { PrismaClient } from '@prisma/client';
import { ISubjectPermissionRepository } from '../../contracts/subject-permission-repository.interface';

export class PrismaSubjectPermissionRepository implements ISubjectPermissionRepository {
  constructor(private prisma: PrismaClient) {}

  async assignPermission(subjectId: string, subjectType: string, permissionId: number) {
    return this.prisma.subjectPermission.create({
      data: { subjectId, subjectType, permissionId, isActive: 1 },
    });
  }

  async getPermissions(subjectId: string, subjectType: string) {
    return this.prisma.subjectPermission.findMany({
      where: { subjectId, subjectType, isActive: 1 },
      include: { permission: true },
    });
  }

  async hasPermission(subjectId: string, subjectType: string, permissionName: string) {
    const count = await this.prisma.subjectPermission.count({
      where: {
        subjectId,
        subjectType,
        isActive: 1,
        permission: { name: permissionName },
      },
    });
    return count > 0 ? 1 : 0;
  }

  async syncSubjectPermissions(subjectId: string, subjectType: string, permissionIds: number[]) {
    const current = await this.prisma.subjectPermission.findMany({ where: { subjectId, subjectType } });
    const currentIds = current.map(p => p.permissionId);

    const toAdd = permissionIds.filter(id => !currentIds.includes(id));
    if (toAdd.length) {
      await this.prisma.subjectPermission.createMany({
        data: toAdd.map(permissionId => ({ subjectId, subjectType, permissionId, isActive: 1 })),
        skipDuplicates: true,
      });
    }

    const toRemove = currentIds.filter(id => !permissionIds.includes(id));
    if (toRemove.length) {
      await this.prisma.subjectPermission.deleteMany({
        where: { subjectId, subjectType, permissionId: { in: toRemove } },
      });
    }
  }
}
