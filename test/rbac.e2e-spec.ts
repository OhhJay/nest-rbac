import { Test, TestingModule } from '@nestjs/testing';
import { RbacModule } from '../src/rbac.module'; 
import { PrismaClient } from '@prisma/client';
import { PrismaRoleRepository } from '../src/adapters/prisma/prisma-role.repository';
import { PrismaPermissionRepository } from '../src/adapters/prisma/prisma-permission.repository';
import { AuthorizationService } from 'src/services/authorization/authorization.service';
import { PermissionService } from 'src/services/permission/permission.service';
import { RoleService } from 'src/services/role/role.service';

describe('RBAC Package Full Integration (e2e)', () => {
  let roleService: RoleService;
  let permissionService: PermissionService;
  let authService: AuthorizationService;
  const prisma = new PrismaClient();

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [RbacModule.forRoot({ repositories: { role: PrismaRoleRepository, permission: PrismaPermissionRepository } })],
    }).compile();

    roleService = module.get<RoleService>(RoleService);
    permissionService = module.get<PermissionService>(PermissionService);
    authService = module.get<AuthorizationService>(AuthorizationService);
  });

  afterAll(async () => await prisma.$disconnect());

  beforeEach(async () => {
    await prisma.subjectPermission.deleteMany();
    await prisma.subjectRole.deleteMany();
    await prisma.permissionToRole.deleteMany();
    await prisma.permission.deleteMany();
    await prisma.role.deleteMany();
  });

  it('should assign role and sync permissions', async () => {
    const role = await roleService.createRole('editor');
    const perm1 = await permissionService.createPermission('post.create');
    const perm2 = await permissionService.createPermission('post.edit');

    await roleService.syncRolePermissions(role.id, [perm1.id, perm2.id]);
    const perms = await roleService.getPermissionsForRole(role.id);
    expect(perms.map(p => p.name)).toEqual(expect.arrayContaining(['post.create', 'post.edit']));
  });

  it('should authorize subject via assigned role', async () => {
    const role = await roleService.createRole('editor');
    const perm = await permissionService.createPermission('post.edit');

    await roleService.syncRolePermissions(role.id, [perm.id]);
    const subjectId = 'user1';
    const subjectType = 'user';
    await roleService.assignToSubject(subjectId, subjectType, role.id);

    const canEdit = await authService.can(subjectId, subjectType, 'post.edit');
    expect(canEdit).toBe(true);
  });
});
