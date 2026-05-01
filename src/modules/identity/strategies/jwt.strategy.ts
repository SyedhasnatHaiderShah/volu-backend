import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { KeyService } from '../services/key.service';
import { RevocationService } from '../services/revocation.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    private readonly keyService: KeyService,
    private readonly revocationService: RevocationService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKeyProvider: async (request, rawJwtToken, done) => {
        try {
          const payload = JSON.parse(Buffer.from(rawJwtToken.split('.')[0], 'base64').toString());
          const kid = payload.kid;
          const publicKey = await this.keyService.getPublicKey(kid);
          done(null, publicKey);
        } catch (e) {
          done(e);
        }
      },
      algorithms: ['RS256'],
    });
  }

  async validate(payload: any) {
    if (payload.jti) {
        const isRevoked = await this.revocationService.isRevoked(payload.jti);
        if (isRevoked) {
            throw new UnauthorizedException('Token has been revoked');
        }
    }
    return {
        id: payload.sub,
        email: payload.email,
        phone: payload.phone,
        role: payload.role,
        merchantId: payload.merchantId
    };
  }
}
