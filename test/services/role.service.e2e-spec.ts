import { Test, TestingModule } from '@nestjs/testing';
import { RbacModule } from '../../src/rbac.module'; 
import { PrismaClient } from '@prisma/client';
import { PrismaRoleRepository } from '../../src/adapters/prisma/prisma-role.repository';
import { PrismaPermissionRepository } from '../../src/adapters/prisma/prisma-permission.repository';
import { RoleService } from 'src/services/role/role.service';

describe('RoleService (e2e)', () => {
  let roleService: RoleService;
  const prisma = new PrismaClient();

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [RbacModule.forRoot({ repositories: { role: PrismaRoleRepository, permission: PrismaPermissionRepository } })],
    }).compile();

    roleService = module.get<RoleService>(RoleService);
  });

  afterAll(async () => await prisma.$disconnect());

  beforeEach(async () => {
    await prisma.subjectRole.deleteMany();
    await prisma.permissionToRole.deleteMany();
    await prisma.role.deleteMany();
  });

  it('should create and fetch a role', async () => {
    const role = await roleService.createRole('tester', 'Test role');
    expect(role).toHaveProperty('id');

    const fetched = await roleService.getRoleById(role.id);
    expect(fetched.name).toBe('tester');
  });

  it('should assign role to subject and remove it', async () => {
    const role = await roleService.createRole('editor');

    const subjectId = 'user1';
    const subjectType = 'user';
    await roleService.assignToSubject(subjectId, subjectType, role.id);

    const roles = await roleService.getRolesForSubject(subjectId, subjectType);
    expect(roles.map(r => r.id)).toContain(role.id);

    await roleService.removeFromSubject(subjectId, subjectType, role.id);
    const updatedRoles = await roleService.getRolesForSubject(subjectId, subjectType);
    expect(updatedRoles.map(r => r.id)).not.toContain(role.id);
  });
});
