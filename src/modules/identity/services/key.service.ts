import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class KeyService implements OnModuleInit {
  private readonly logger = new Logger(KeyService.name);
  private keys: Map<string, { privateKey: string; publicKey: string }> = new Map();
  private currentKid: string = 'v1';

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    this.loadKeys();
  }

  private loadKeys() {
    const privateKey = this.config.get<string>('JWT_PRIVATE_KEY');
    const publicKey = this.config.get<string>('JWT_PUBLIC_KEY');

    if (privateKey && publicKey) {
      this.keys.set('v1', {
        privateKey: privateKey.replace(/\\n/g, '\n'),
        publicKey: publicKey.replace(/\\n/g, '\n'),
      });
      this.currentKid = 'v1';
      this.logger.log('Loaded JWT keys for kid: v1');
    } else {
      this.logger.warn('JWT keys not found in config. Token signing will fail.');
    }
  }

  async getSigningKey() {
    const key = this.keys.get(this.currentKid);
    if (!key) {
      throw new Error(`No signing key found for kid: ${this.currentKid}`);
    }
    return { kid: this.currentKid, privateKey: key.privateKey };
  }

  async getPublicKey(kid: string) {
    return this.keys.get(kid)?.publicKey;
  }

  async getAllPublicKeys() {
    const publicKeys: Record<string, string> = {};
    for (const [kid, key] of this.keys.entries()) {
      publicKeys[kid] = key.publicKey;
    }
    return publicKeys;
  }

  async rotateKeys(newKid: string, privateKey: string, publicKey: string) {
    this.keys.set(newKid, { privateKey, publicKey });
    this.currentKid = newKid;
    this.logger.log(`Rotated JWT keys to kid: ${newKid}`);
  }
}
