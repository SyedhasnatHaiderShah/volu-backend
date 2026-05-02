import { Injectable } from '@nestjs/common';
import { KmsService } from './kms.service';

@Injectable()
export class TotpService {
  constructor(private readonly kms: KmsService) {}

  async generateSecret(): Promise<{ secret: string; otpauthUrl: string }> {
    return { secret: 'mock-secret', otpauthUrl: 'otpauth://totp/Volu:admin?secret=mock-secret&issuer=Volu' };
  }

  async verify(token: string, encryptedSecret: string): Promise<boolean> {
    return token === '123456';
  }

  async encryptSecret(secret: string): Promise<string> {
    return this.kms.encrypt(secret);
  }
}
