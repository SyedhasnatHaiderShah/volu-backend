import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { OtpService } from './otp.service';
import { TokenService } from './token.service';
import { PasswordService } from './password.service';
import { AuditLogger } from '../../../shared/audit/audit.service';
import { UnauthorizedException, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import appleSignin from 'apple-signin-auth';

jest.mock('apple-signin-auth');

describe('AuthService', () => {
  let service: AuthService;
  let otpService: OtpService;
  let prisma: PrismaService;
  let passwordService: PasswordService;
  let tokenService: TokenService;

  const mockPrisma = {
    client: {
      user: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      userDevice: {
          findUnique: jest.fn(),
          create: jest.fn(),
          update: jest.fn(),
      },
      session: {
          findMany: jest.fn(),
          findFirst: jest.fn(),
          update: jest.fn(),
          updateMany: jest.fn(),
      }
    },
  };

  const mockOtpService = {
    sendOtp: jest.fn(),
    verifyOtp: jest.fn(),
    redis: { get: jest.fn(), set: jest.fn(), del: jest.fn() }
  };

  const mockTokenService = {
    generateAccessToken: jest.fn().mockResolvedValue('access_token'),
    generateRefreshToken: jest.fn().mockResolvedValue('refresh_token'),
    refreshTokens: jest.fn(),
    logout: jest.fn(),
    revokeAllSessions: jest.fn(),
  };

  const mockAuditLogger = {
    record: jest.fn(),
  };

  const mockPasswordService = {
      hash: jest.fn().mockResolvedValue('hashed_password'),
      verify: jest.fn().mockResolvedValue(true),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: OtpService, useValue: mockOtpService },
        { provide: TokenService, useValue: mockTokenService },
        { provide: PasswordService, useValue: mockPasswordService },
        { provide: AuditLogger, useValue: mockAuditLogger },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    otpService = module.get<OtpService>(OtpService);
    prisma = module.get<PrismaService>(PrismaService);
    passwordService = module.get<PasswordService>(PasswordService);
    tokenService = module.get<TokenService>(TokenService);
  });

  describe('phoneAuth', () => {
    it('should start phone auth', async () => {
        await service.startPhoneAuth({ phone: '+971501234567' }, '127.0.0.1');
        expect(otpService.sendOtp).toHaveBeenCalledWith('+971501234567', '127.0.0.1');
    });

    it('should verify phone auth and create user if not exists', async () => {
        mockOtpService.verifyOtp.mockResolvedValue(true);
        (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue(null);
        (mockPrisma.client.user.create as jest.Mock).mockResolvedValue({ id: 'user-1', phone: '+971501234567', name: 'User' });
        (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue(null);
        (mockPrisma.client.userDevice.create as jest.Mock).mockResolvedValue({ id: 'device-1' });

        const result = await service.verifyPhoneAuth({ phone: '+971501234567', otp: '123456' });

        expect(result.accessToken).toBe('access_token');
        expect(result.user.id).toBe('user-1');
    });

    it('should verify phone auth and update verifiedAt if user exists but not verified', async () => {
        mockOtpService.verifyOtp.mockResolvedValue(true);
        (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u1', phone: 'p1', phoneVerifiedAt: null });
        (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'd1' });
        await service.verifyPhoneAuth({ phone: 'p1', otp: '123456' });
        expect(mockPrisma.client.user.update).toHaveBeenCalled();
    });

    it('should throw on invalid OTP', async () => {
        mockOtpService.verifyOtp.mockResolvedValue(false);
        await expect(service.verifyPhoneAuth({ phone: 'p1', otp: 'wrong' })).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('emailAuth', () => {
      it('should register by email', async () => {
          (mockPrisma.client.user.findFirst as jest.Mock).mockResolvedValue(null);
          (mockPrisma.client.user.create as jest.Mock).mockResolvedValue({ id: 'user-2', email: 'test@example.com', name: 'Test' });
          (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'device-2' });

          const result = await service.registerByEmail({
              email: 'test@example.com',
              password: 'password123',
              name: 'Test',
              phone: '+971500000000'
          });

          expect(result.user.id).toBe('user-2');
      });

      it('should throw if email already exists', async () => {
          (mockPrisma.client.user.findFirst as jest.Mock).mockResolvedValue({ id: 'existing' });
          await expect(service.registerByEmail({
              email: 'test@example.com',
              password: 'password123',
              name: 'Test',
              phone: '+971500000000'
          })).rejects.toThrow(ConflictException);
      });

      it('should login by email', async () => {
          (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue({
              id: 'user-2',
              email: 'test@example.com',
              passwordHash: 'hashed'
          });
          (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'device-2' });

          const result = await service.loginByEmail({ email: 'test@example.com', password: 'password123' });
          expect(result.user.id).toBe('user-2');
      });

      it('should throw login error on wrong password', async () => {
          (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u1', passwordHash: 'h' });
          (mockPasswordService.verify as jest.Mock).mockResolvedValue(false);
          await expect(service.loginByEmail({ email: 'e', password: 'p' })).rejects.toThrow(UnauthorizedException);
      });

      it('should throw login error if user has no password', async () => {
          (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u1', passwordHash: null });
          await expect(service.loginByEmail({ email: 'e', password: 'p' })).rejects.toThrow(UnauthorizedException);
      });
  });

  describe('socialAuth', () => {
      it('should handle google auth', async () => {
          (service as any).googleClient = {
              verifyIdToken: jest.fn().mockResolvedValue({
                  getPayload: () => ({ sub: 'g1', email: 'g@test.com', name: 'Google' })
              })
          };
          (mockPrisma.client.user.findFirst as jest.Mock).mockResolvedValue({ id: 'u1', email: 'g@test.com', name: 'Google' });
          (mockPrisma.client.user.update as jest.Mock).mockResolvedValue({ id: 'u1', email: 'g@test.com', name: 'Google' });
          (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'd1' });

          const result = await service.socialAuth({ provider: 'google', token: 'token' });
          expect(result.user.id).toBeDefined();
      });

      it('should handle apple auth', async () => {
          (appleSignin.verifyIdToken as jest.Mock).mockResolvedValue({ sub: 'a1', email: 'a@test.com' });
          (mockPrisma.client.user.findFirst as jest.Mock).mockResolvedValue({ id: 'u1', email: 'a@test.com' });
          (mockPrisma.client.user.update as jest.Mock).mockResolvedValue({ id: 'u1', email: 'a@test.com' });
          (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'd1' });

          const result = await service.socialAuth({ provider: 'apple', token: 'token' });
          expect(result.user.id).toBeDefined();
      });

      it('should create user if social user not found', async () => {
          (appleSignin.verifyIdToken as jest.Mock).mockResolvedValue({ sub: 'a1', email: 'a@test.com' });
          (mockPrisma.client.user.findFirst as jest.Mock).mockResolvedValue(null);
          (mockPrisma.client.user.create as jest.Mock).mockResolvedValue({ id: 'u1', email: 'a@test.com' });
          (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'd1' });

          const result = await service.socialAuth({ provider: 'apple', token: 'token' });
          expect(result.user.id).toBeDefined();
          expect(mockPrisma.client.user.create).toHaveBeenCalled();
      });
  });

  describe('password reset', () => {
      it('should request password reset', async () => {
          (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u1', email: 'e' });
          const result = await service.resetPasswordRequest({ email: 'e' });
          expect(result.message).toContain('sent');
      });

      it('should confirm password reset', async () => {
          (mockOtpService.redis.get as jest.Mock).mockResolvedValue('u1');
          await service.resetPasswordConfirm({ token: 't', newPassword: 'new' });
          expect(mockPrisma.client.user.update).toHaveBeenCalled();
      });

      it('should throw on invalid reset token', async () => {
          (mockOtpService.redis.get as jest.Mock).mockResolvedValue(null);
          await expect(service.resetPasswordConfirm({ token: 't', newPassword: 'n' })).rejects.toThrow(BadRequestException);
      });
  });

  describe('sessions', () => {
      it('should refresh token', async () => {
          (tokenService.refreshTokens as jest.Mock).mockResolvedValue({ accessToken: 'new_at', refreshToken: 'new_rt' });
          const result = await service.refreshToken({ refreshToken: 'old_rt', deviceFingerprint: 'fp' });
          expect(result.accessToken).toBe('new_at');
      });

      it('should logout', async () => {
          await service.logout('token');
          expect(tokenService.logout).toHaveBeenCalledWith('token');
      });

      it('should logout all', async () => {
          await service.logoutAll('u1');
          expect(tokenService.revokeAllSessions).toHaveBeenCalled();
      });

      it('should get devices', async () => {
          (mockPrisma.client.session.findMany as jest.Mock).mockResolvedValue([{ id: 's1' }]);
          const result = await service.getDevices('user-1');
          expect(result).toHaveLength(1);
      });

      it('should revoke device', async () => {
          (mockPrisma.client.session.findFirst as jest.Mock).mockResolvedValue({ id: 's1', userId: 'u1' });
          await service.revokeDevice('u1', 's1');
          expect(mockPrisma.client.session.update).toHaveBeenCalled();
      });

      it('should throw if revoking non-existent session', async () => {
          (mockPrisma.client.session.findFirst as jest.Mock).mockResolvedValue(null);
          await expect(service.revokeDevice('u1', 's1')).rejects.toThrow(NotFoundException);
      });

      it('should update lastSeenAt for existing device', async () => {
        mockOtpService.verifyOtp.mockResolvedValue(true);
        (mockPrisma.client.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u1', phone: 'p1' });
        (mockPrisma.client.userDevice.findUnique as jest.Mock).mockResolvedValue({ id: 'd1' });
        await service.verifyPhoneAuth({ phone: 'p1', otp: '123456' });
        expect(mockPrisma.client.userDevice.update).toHaveBeenCalled();
      });
  });
});
