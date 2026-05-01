import { Test, TestingModule } from '@nestjs/testing';
import { OtpService } from './otp.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, ForbiddenException } from '@nestjs/common';

describe('OtpService', () => {
  let service: OtpService;
  let configService: ConfigService;

  const mockRedis = {
    incr: jest.fn(),
    expire: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OtpService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key) => {
              if (key === 'NODE_ENV') return 'development';
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<OtpService>(OtpService);
    (service as any).redis = mockRedis;
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should send OTP and respect rate limits', async () => {
    mockRedis.get.mockResolvedValue(null); // not blocked
    mockRedis.incr.mockResolvedValue(1); // IP count
    mockRedis.incr.mockResolvedValueOnce(1).mockResolvedValueOnce(1); // IP then daily
    mockRedis.get.mockResolvedValueOnce(null).mockResolvedValueOnce(null); // blocked then cooldown

    await service.sendOtp('+971501234567', '127.0.0.1');

    expect(mockRedis.set).toHaveBeenCalledWith(expect.stringContaining('otp:val:'), expect.any(String), 'EX', 300);
    expect(mockRedis.expire).toHaveBeenCalled();
  });

  it('should throw if blocked', async () => {
      mockRedis.get.mockResolvedValue('1');
      await expect(service.sendOtp('+971501234567', '127.0.0.1')).rejects.toThrow(ForbiddenException);
  });

  it('should throw if IP limit reached', async () => {
    mockRedis.get.mockResolvedValue(null);
    mockRedis.incr.mockResolvedValue(31);
    await expect(service.sendOtp('+971501234567', '127.0.0.1')).rejects.toThrow(BadRequestException);
  });

  it('should throw if daily limit reached', async () => {
    mockRedis.get.mockResolvedValue(null); // not blocked
    mockRedis.incr.mockResolvedValueOnce(1); // IP ok
    mockRedis.incr.mockResolvedValueOnce(11); // Daily reached
    await expect(service.sendOtp('+971501234567', '127.0.0.1')).rejects.toThrow(BadRequestException);
  });

  it('should throw if in cooldown', async () => {
      mockRedis.get.mockResolvedValueOnce(null); // not blocked
      mockRedis.incr.mockResolvedValue(1);
      mockRedis.get.mockResolvedValueOnce('1'); // cooldown active
      await expect(service.sendOtp('+971501234567', '127.0.0.1')).rejects.toThrow(BadRequestException);
  });

  it('should verify valid OTP', async () => {
    mockRedis.get.mockResolvedValue('123456');
    mockRedis.incr.mockResolvedValue(1); // attempts

    const isValid = await service.verifyOtp('+971501234567', '123456');
    expect(isValid).toBe(true);
  });

  it('should fail on invalid OTP and increment attempts', async () => {
      mockRedis.get.mockResolvedValue('123456');
      mockRedis.incr.mockResolvedValue(1);

      const isValid = await service.verifyOtp('+971501234567', 'wrong');
      expect(isValid).toBe(false);
      expect(mockRedis.incr).toHaveBeenCalled();
  });

  it('should block after 10 failed attempts', async () => {
      mockRedis.get.mockResolvedValue('123456'); // correct one
      mockRedis.incr.mockResolvedValue(10); // failed attempts count

      await expect(service.verifyOtp('+971501234567', 'wrong')).rejects.toThrow(ForbiddenException);
      expect(mockRedis.set).toHaveBeenCalledWith(expect.stringContaining('blocked'), '1');
  });

  it('should return false if no OTP stored', async () => {
      mockRedis.get.mockResolvedValue(null);
      const isValid = await service.verifyOtp('p', 'o');
      expect(isValid).toBe(false);
  });
});
