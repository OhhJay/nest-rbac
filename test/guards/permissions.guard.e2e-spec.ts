import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Controller, Get, UseGuards } from '@nestjs/common';
import request from 'supertest';
import { PermissionsGuard } from '../../src/guards/permissions.guard'; 
import { Permissions } from '../../src/decorators/permissions.decorator';
import { AuthorizationService } from 'src/services/authorization/authorization.service';

@Controller()
class TestController {
  @Get('edit')
  @Permissions('post.edit')
  @UseGuards(PermissionsGuard)
  getEdit() {
    return { message: 'Edit post content' };
  }
}

describe('PermissionsGuard (e2e)', () => {
  let app: INestApplication;
  let authService: AuthorizationService;

  const mockAuthService = {
    can: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [TestController],
      providers: [
        { provide: AuthorizationService, useValue: mockAuthService },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => await app.close());

  it('allows access when user has the permission', async () => {
    mockAuthService.can.mockResolvedValueOnce(true);

    await request(app.getHttpServer())
      .get('/edit')
      .set('user-id', '1')
      .expect(200)
      .expect(res => {
        expect(res.body.message).toBe('Edit post content');
      });
  });

  it('denies access when user does NOT have the permission', async () => {
    mockAuthService.can.mockResolvedValueOnce(false);

    await request(app.getHttpServer())
      .get('/edit')
      .set('user-id', '2')
      .expect(403);
  });
});
