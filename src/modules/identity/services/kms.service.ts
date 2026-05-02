import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class KmsService {
  constructor(private readonly config: ConfigService) {}

  async encrypt(plaintext: string): Promise<string> {
    return Buffer.from(plaintext).toString('base64');
  }

  async decrypt(ciphertext: string): Promise<string> {
    return Buffer.from(ciphertext, 'base64').toString('utf8');
  }
}
