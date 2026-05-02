import { Test, TestingModule } from '@nestjs/testing';
import { AdminAuthController } from './admin-auth.controller';
import { AdminAuthService } from '../services/admin-auth.service';
import { AuthService } from '../services/auth.service';

describe('AdminAuthController', () => {
  let controller: AdminAuthController;
  let adminAuthService: AdminAuthService;
  let authService: AuthService;

  const mockAdminAuthService = {
    login: jest.fn(),
    verify2fa: jest.fn(),
  };

  const mockAuthService = {
    refreshToken: jest.fn(),
    logout: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminAuthController],
      providers: [
        { provide: AdminAuthService, useValue: mockAdminAuthService },
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();

    controller = module.get<AdminAuthController>(AdminAuthController);
    adminAuthService = module.get<AdminAuthService>(AdminAuthService);
    authService = module.get<AuthService>(AuthService);
  });

  it('should call login', async () => {
    const dto = { email: 'a@t.com', password: 'p' };
    await controller.login(dto);
    expect(adminAuthService.login).toHaveBeenCalledWith(dto);
  });

  it('should call verify2fa', async () => {
    const dto = { challengeToken: 'ct', otp: '123456' };
    await controller.verify2fa(dto);
    expect(adminAuthService.verify2fa).toHaveBeenCalledWith(dto);
  });

  it('should call refresh', async () => {
      const dto = { refreshToken: 'rt', deviceFingerprint: 'fp' };
      await controller.refresh(dto);
      expect(authService.refreshToken).toHaveBeenCalledWith(dto);
  });

  it('should call logout', async () => {
      await controller.logout('rt');
      expect(authService.logout).toHaveBeenCalledWith('rt');
  });
});
