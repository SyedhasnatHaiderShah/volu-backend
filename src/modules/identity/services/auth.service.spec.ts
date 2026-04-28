import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UserRepository } from '../repositories/user.repository';
import { JwtService } from '@nestjs/jwt';
import { OtpService } from './otp.service';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let userRepo: UserRepository;
  let otpService: OtpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserRepository,
          useValue: {
            findByPhone: jest.fn(),
            findByEmail: jest.fn(),
            create: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn().mockReturnValue('token') },
        },
        {
          provide: OtpService,
          useValue: { verifyOtp: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepo = module.get<UserRepository>(UserRepository);
    otpService = module.get<OtpService>(OtpService);
  });

  describe('registerByPhone', () => {
    it('should register a new user with valid OTP', async () => {
      jest.spyOn(otpService, 'verifyOtp').mockResolvedValue(true);
      jest.spyOn(userRepo, 'findByPhone').mockResolvedValue(null);
      jest.spyOn(userRepo, 'create').mockResolvedValue({
        id: 'user-id',
        phone: '+971501234567',
        name: 'John',
      } as any);

      const result = await service.registerByPhone({
        phone: '+971501234567',
        name: 'John',
        otp: '123456',
      });

      expect(result.accessToken).toBe('token');
      expect(result.user.name).toBe('John');
    });

    it('should throw if OTP is invalid', async () => {
      jest.spyOn(otpService, 'verifyOtp').mockResolvedValue(false);
      await expect(
        service.registerByPhone({
          phone: '+971501234567',
          name: 'John',
          otp: 'wrong',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if phone already registered', async () => {
      jest.spyOn(otpService, 'verifyOtp').mockResolvedValue(true);
      jest
        .spyOn(userRepo, 'findByPhone')
        .mockResolvedValue({ id: 'exists' } as any);
      await expect(
        service.registerByPhone({
          phone: '+971501234567',
          name: 'John',
          otp: '123456',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });
});
