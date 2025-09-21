import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Controller, Get, UseGuards } from '@nestjs/common';
import request from 'supertest';
import { RolesGuard } from '../../src/guards/roles.guard';
import { PermissionsGuard } from '../../src/guards/permissions.guard';
import { Roles } from '../../src/decorators/roles.decorator';
import { Permissions } from '../../src/decorators/permissions.decorator'; 
import { PrismaClient } from '@prisma/client'; 
import { AuthorizationService } from 'src/services/authorization/authorization.service';
import { seedTestData } from './seed';

@Controller()
class TestController {
  @Get('admin')
  @Roles('admin')
  @UseGuards(RolesGuard)
  adminRoute() {
    return { message: 'Admin content' };
  }

  @Get('edit')
  @Permissions('post.edit')
  @UseGuards(PermissionsGuard)
  editRoute() {
    return { message: 'Edit post content' };
  }
}

describe('RBAC Guards Integration (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  let authService: AuthorizationService;
  let adminRole, editorRole;

  beforeAll(async () => {
    prisma = new PrismaClient();
    const seed = await seedTestData();
    adminRole = seed.adminRole;
    editorRole = seed.editorRole;

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [TestController],
      providers: [AuthorizationService],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  it('allows admin user to access admin route', async () => {
    // Assign user 1 as admin
    await prisma.subjectRole.create({
      data: { subjectId: '1', subjectType: 'user', roleId: adminRole.id },
    });

    await request(app.getHttpServer())
      .get('/admin')
      .set('user-id', '1')
      .expect(200)
      .expect(res => {
        expect(res.body.message).toBe('Admin content');
      });
  });

  it('denies non-admin user access to admin route', async () => {
    await request(app.getHttpServer())
      .get('/admin')
      .set('user-id', '2') // no role assigned
      .expect(403);
  });

  it('allows user with editor role to access edit route', async () => {
    // Assign user 2 as editor
    await prisma.subjectRole.create({
      data: { subjectId: '2', subjectType: 'user', roleId: editorRole.id },
    });

    await request(app.getHttpServer())
      .get('/edit')
      .set('user-id', '2')
      .expect(200)
      .expect(res => {
        expect(res.body.message).toBe('Edit post content');
      });
  });

  it('denies user without permission to edit route', async () => {
    await request(app.getHttpServer())
      .get('/edit')
      .set('user-id', '3') // no role assigned
      .expect(403);
  });
});
