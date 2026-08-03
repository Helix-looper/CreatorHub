import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, StrategyOptionsWithRequest } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { JwtPayload } from './jwt.strategy';

export interface JwtRefreshPayload extends JwtPayload {
  family: string; // Token family for detecting reuse attacks
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(private readonly configService: ConfigService) {
    const opts: StrategyOptionsWithRequest = {
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.['refresh_token'] ?? null,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.refreshSecret') as string,
      passReqToCallback: true,
    };
    super(opts);
  }

  validate(req: Request, payload: JwtRefreshPayload): JwtRefreshPayload & { rawToken: string } {
    const rawToken: string | undefined =
      (req.cookies as Record<string, string> | undefined)?.['refresh_token'] ??
      req.headers?.authorization?.replace('Bearer ', '');

    if (!rawToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    return { ...payload, rawToken };
  }
}
