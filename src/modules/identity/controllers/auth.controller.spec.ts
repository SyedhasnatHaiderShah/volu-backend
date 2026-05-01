import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from '../services/auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockAuthService = {
    startPhoneAuth: jest.fn(),
    verifyPhoneAuth: jest.fn(),
    registerByEmail: jest.fn(),
    loginByEmail: jest.fn(),
    socialAuth: jest.fn(),
    refreshToken: jest.fn(),
    logout: jest.fn(),
    logoutAll: jest.fn(),
    resetPasswordRequest: jest.fn(),
    resetPasswordConfirm: jest.fn(),
    getDevices: jest.fn(),
    revokeDevice: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
  });

  it('should call startPhoneAuth', async () => {
    const dto = { phone: '+971501234567' };
    await controller.startPhoneAuth(dto, { ip: '127.0.0.1' } as any);
    expect(service.startPhoneAuth).toHaveBeenCalledWith(dto, '127.0.0.1');
  });

  it('should call verifyPhoneAuth', async () => {
    const dto = { phone: '+971501234567', otp: '123456' };
    await controller.verifyPhoneAuth(dto);
    expect(service.verifyPhoneAuth).toHaveBeenCalledWith(dto);
  });

  it('should call registerByEmail', async () => {
    const dto = { email: 'e', password: 'p', name: 'n', phone: 'p' };
    await controller.registerByEmail(dto);
    expect(service.registerByEmail).toHaveBeenCalledWith(dto);
  });

  it('should call loginByEmail', async () => {
      const dto = { email: 'e', password: 'p' };
      await controller.loginByEmail(dto);
      expect(service.loginByEmail).toHaveBeenCalledWith(dto);
  });

  it('should call socialAuth', async () => {
      const dto = { provider: 'google' as any, token: 't' };
      await controller.socialAuth(dto);
      expect(service.socialAuth).toHaveBeenCalledWith(dto);
  });

  it('should call refreshToken', async () => {
      const dto = { refreshToken: 'r', deviceFingerprint: 'f' };
      await controller.refreshToken(dto);
      expect(service.refreshToken).toHaveBeenCalledWith(dto);
  });

  it('should call logout', async () => {
      await controller.logout('r');
      expect(service.logout).toHaveBeenCalledWith('r');
  });

  it('should call logoutAll', async () => {
      await controller.logoutAll({ user: { id: 'u1' } });
      expect(service.logoutAll).toHaveBeenCalledWith('u1');
  });

  it('should call resetPasswordRequest', async () => {
      const dto = { email: 'e' };
      await controller.resetPasswordRequest(dto);
      expect(service.resetPasswordRequest).toHaveBeenCalledWith(dto);
  });

  it('should call resetPasswordConfirm', async () => {
      const dto = { token: 't', newPassword: 'n' };
      await controller.resetPasswordConfirm(dto);
      expect(service.resetPasswordConfirm).toHaveBeenCalledWith(dto);
  });

  it('should call getDevices', async () => {
      await controller.getDevices({ user: { id: 'u1' } });
      expect(service.getDevices).toHaveBeenCalledWith('u1');
  });

  it('should call revokeDevice', async () => {
      await controller.revokeDevice({ user: { id: 'u1' } }, 's1');
      expect(service.revokeDevice).toHaveBeenCalledWith('u1', 's1');
  });
});
