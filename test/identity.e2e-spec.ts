import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/shared/prisma/prisma.service';
import { Redis } from 'ioredis';
import { OtpService } from './../src/modules/identity/services/otp.service';

describe('Authentication (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: Redis;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
    const otpService = app.get<OtpService>(OtpService);
    redis = (otpService as any).redis;
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/phone/start (POST)', () => {
    return request(app.getHttpServer())
      .post('/auth/phone/start')
      .send({ phone: '+971501234567' })
      .expect(201)
      .expect({ message: 'OTP sent' });
  });

  it('/auth/phone/verify (POST)', async () => {
    await redis.set('otp:val:+971501234567', '123456', 'EX', 60);

    const response = await request(app.getHttpServer())
      .post('/auth/phone/verify')
      .send({ phone: '+971501234567', otp: '123456' })
      .expect(201);

    expect(response.body.accessToken).toBeDefined();
    expect(response.body.refreshToken).toBeDefined();
    expect(response.body.user.phone).toBe('+971501234567');
  });

  it('/auth/phone/verify (POST) - invalid OTP', async () => {
    await redis.set('otp:val:+971501234567', '123456', 'EX', 60);

    await request(app.getHttpServer())
      .post('/auth/phone/verify')
      .send({ phone: '+971501234567', otp: 'wrong' })
      .expect(401);
  });
});
