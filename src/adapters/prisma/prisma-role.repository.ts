// src/adapters/prisma/prisma-role.repository.ts
import { PrismaClient } from '@prisma/client';
import { IRoleRepository } from '../../contracts/role-repository.interface';

export class PrismaRoleRepository implements IRoleRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: number) {
    return this.prisma.role.findUnique({ where: { id } });
  }

  async findByName(name: string) {
    return this.prisma.role.findUnique({ where: { name } });
  }

  async create(data: { name: string; description?: string }) {
    return this.prisma.role.create({ data });
  }

  async assignToSubject(subjectId: string, subjectType: string, roleId: number) {
    return this.prisma.subjectRole.create({
      data: { subjectId, subjectType, roleId },
    });
  }

  async removeFromSubject(subjectId: string, subjectType: string, roleId: number) {
    return this.prisma.subjectRole.create({
      data: { subjectId, subjectType, roleId },
    });
  }

  async getRolesForSubject(subjectId: string, subjectType: string) {
    return this.prisma.subjectRole.findMany({
      where: { subjectId, subjectType },
    });
  }
  async getPermissionsForRole(roleId: number) {
    return this.prisma.permission.findMany({
      where: { roles: { some: { id: roleId } } },
    });
  }

  async syncPermissions(roleId: number, permissionIds: number[]) {
    const current = await this.prisma.permissionToRole.findMany({ where: { roleId } });
    const currentIds = current.map(p => p.permissionId);

    // Add missing
    const toAdd = permissionIds.filter(id => !currentIds.includes(id));
    if (toAdd.length) {
      await this.prisma.permissionToRole.createMany({
        data: toAdd.map(permissionId => ({ roleId, permissionId })),
        skipDuplicates: true,
      });
    }

    // Remove extra
    const toRemove = currentIds.filter(id => !permissionIds.includes(id));
    if (toRemove.length) {
      await this.prisma.permissionToRole.deleteMany({
        where: { roleId, permissionId: { in: toRemove } },
      });
    }
  }
}
