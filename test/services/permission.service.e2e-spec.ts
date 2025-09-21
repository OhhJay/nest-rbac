import { Test, TestingModule } from '@nestjs/testing';
import { RbacModule } from '../../src/rbac.module'; 
import { PrismaClient } from '@prisma/client';
import { PrismaRoleRepository } from '../../src/adapters/prisma/prisma-role.repository';
import { PrismaPermissionRepository } from '../../src/adapters/prisma/prisma-permission.repository';
import { PermissionService } from 'src/services/permission/permission.service';

describe('PermissionService (e2e)', () => {
  let permissionService: PermissionService;
  const prisma = new PrismaClient();

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [RbacModule.forRoot({ repositories: { role: PrismaRoleRepository, permission: PrismaPermissionRepository } })],
    }).compile();

    permissionService = module.get<PermissionService>(PermissionService);
  });

  afterAll(async () => await prisma.$disconnect());

  beforeEach(async () => {
    await prisma.subjectPermission.deleteMany();
    await prisma.permissionToRole.deleteMany();
    await prisma.permission.deleteMany();
  });

  it('should create and fetch a permission', async () => {
    const permission = await permissionService.createPermission('post.create');
    expect(permission).toHaveProperty('id');

    const fetched = await permissionService.getPermissionById(permission.id);
    expect(fetched.name).toBe('post.create');
  });

  it('should assign a permission directly to a subject', async () => {
    const permission = await permissionService.createPermission('post.publish');
    const subjectId = 'user3';
    const subjectType = 'user';

    await permissionService.assignToSubject(subjectId, subjectType, permission.id);

    const assigned = await permissionService.getPermissionsForSubject(subjectId, subjectType);
    expect(assigned.map(p => p.name)).toContain('post.publish');
  });
});
