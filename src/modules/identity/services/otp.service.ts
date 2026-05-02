import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { UnifonicProvider, TwilioProvider, DevOtpProvider } from '../providers/otp.providers';
import { OtpProvider } from '../providers/otp.provider.interface';

@Injectable()
export class OtpService {
  public redis: Redis;
  private primaryProvider: OtpProvider;
  private fallbackProvider: OtpProvider;

  constructor(private readonly config: ConfigService) {
    const redisUrl = this.config.get<string>('REDIS_URL') || 'redis://localhost:6379';
    this.redis = new Redis(redisUrl);

    if (this.config.get('NODE_ENV') === 'development') {
      this.primaryProvider = new DevOtpProvider();
      this.fallbackProvider = new DevOtpProvider();
    } else {
      this.primaryProvider = new UnifonicProvider();
      this.fallbackProvider = new TwilioProvider();
    }
  }

  async sendOtp(phone: string, ip: string): Promise<void> {
    const dailyKey = `otp:daily:${phone}`;
    const cooldownKey = `otp:cooldown:${phone}`;
    const ipRateLimitKey = `otp:ip:${ip}`;
    const blockKey = `otp:blocked:${phone}`;

    const isBlocked = await this.redis.get(blockKey);
    if (isBlocked) throw new ForbiddenException('Phone number is blocked. Manual review required.');

    const ipCount = await this.redis.incr(ipRateLimitKey);
    if (ipCount === 1) await this.redis.expire(ipRateLimitKey, 60);
    if (ipCount > 30) throw new BadRequestException('Too many requests from this IP');

    const dailyCount = await this.redis.incr(dailyKey);
    if (dailyCount === 1) await this.redis.expire(dailyKey, 86400);
    if (dailyCount > 10) throw new BadRequestException('Daily OTP limit reached for this phone');

    const inCooldown = await this.redis.get(cooldownKey);
    if (inCooldown) throw new BadRequestException('Please wait 60s before requesting another OTP');

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpKey = `otp:val:${phone}`;

    await this.redis.set(otpKey, otp, 'EX', 300);
    await this.redis.set(cooldownKey, '1', 'EX', 60);

    const provider = phone.startsWith('+971') ? this.primaryProvider : this.fallbackProvider;
    await provider.sendOtp(phone, otp);
  }

  async verifyOtp(phone: string, otp: string): Promise<boolean> {
    const otpKey = `otp:val:${phone}`;
    const attemptsKey = `otp:failed_attempts:${phone}`;
    const blockKey = `otp:blocked:${phone}`;

    const storedOtp = await this.redis.get(otpKey);
    if (!storedOtp) return false;

    if (storedOtp === otp) {
      await this.redis.del(otpKey);
      return true;
    } else {
      const failedAttempts = await this.redis.incr(attemptsKey);
      if (failedAttempts === 1) await this.redis.expire(attemptsKey, 86400);

      if (failedAttempts >= 10) {
        await this.redis.set(blockKey, '1');
        throw new ForbiddenException('Too many failed attempts. Phone blocked.');
      }
      return false;
    }
  }
}
