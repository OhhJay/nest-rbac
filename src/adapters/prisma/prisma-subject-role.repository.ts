// src/adapters/prisma/prisma-subject-role.repository.ts
import { PrismaClient } from '@prisma/client';
import { ISubjectRoleRepository } from '../../contracts/subject-role-repository.interface';

export class PrismaSubjectRoleRepository implements ISubjectRoleRepository {
  constructor(private prisma: PrismaClient) {}

  async assignRole(subjectId: string, subjectType: string, roleId: number) {
    return this.prisma.subjectRole.create({
      data: { subjectId, subjectType, roleId },
    });
  }

  async getRoles(subjectId: string, subjectType: string) {
    return this.prisma.subjectRole.findMany({
      where: { subjectId, subjectType },
      include: { role: true },
    });
  }

  async syncRoles(subjectId: string, subjectType: string, roleIds: number[]) {
    const current = await this.prisma.subjectRole.findMany({ where: { subjectId, subjectType } });
    const currentIds = current.map(r => r.roleId);

    const toAdd = roleIds.filter(id => !currentIds.includes(id));
    if (toAdd.length) {
      await this.prisma.subjectRole.createMany({
        data: toAdd.map(roleId => ({ subjectId, subjectType, roleId })),
        skipDuplicates: true,
      });
    }

    const toRemove = currentIds.filter(id => !roleIds.includes(id));
    if (toRemove.length) {
      await this.prisma.subjectRole.deleteMany({
        where: { subjectId, subjectType, roleId: { in: toRemove } },
      });
    }
  }
}
