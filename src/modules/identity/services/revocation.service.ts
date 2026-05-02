import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RevocationService {
  private redis: Redis;

  constructor(private readonly config: ConfigService) {
    const redisUrl = this.config.get<string>('REDIS_URL') || 'redis://localhost:6379';
    this.redis = new Redis(redisUrl);
  }

  async revoke(jti: string) {
    await this.redis.set(`revoked_jwt:${jti}`, '1', 'EX', 900);
  }

  async isRevoked(jti: string): Promise<boolean> {
    const exists = await this.redis.get(`revoked_jwt:${jti}`);
    return !!exists;
  }
}
