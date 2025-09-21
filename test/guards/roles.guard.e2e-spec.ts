import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Controller, Get, UseGuards } from '@nestjs/common';
import request from 'supertest';
import { RolesGuard } from '../../src/guards/roles.guard'; 
import { Roles } from '../../src/decorators/roles.decorator';
import { AuthorizationService } from 'src/services/authorization/authorization.service';

@Controller()
class TestController {
  @Get('admin')
  @Roles('admin')
  @UseGuards(RolesGuard)
  getAdmin() {
    return { message: 'Admin content' };
  }
}

describe('RolesGuard (e2e)', () => {
  let app: INestApplication;
  let authService: AuthorizationService;

  const mockAuthService = {
    hasRole: jest.fn(),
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

  it('allows access when user has the role', async () => {
    mockAuthService.hasRole.mockResolvedValueOnce(true);

    await request(app.getHttpServer())
      .get('/admin')
      .set('user-id', '1') // simulate user in request
      .expect(200)
      .expect(res => {
        expect(res.body.message).toBe('Admin content');
      });
  });

  it('denies access when user does NOT have the role', async () => {
    mockAuthService.hasRole.mockResolvedValueOnce(false);

    await request(app.getHttpServer())
      .get('/admin')
      .set('user-id', '2')
      .expect(403);
  });
});
