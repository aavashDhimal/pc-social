import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, StrategyOptions } from 'passport-oauth2';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

/**
 * Generic OAuth2 strategy
 * Override `userProfile` or extend this class for a specific provider
 * (e.g. Google uses passport-google-oauth20 instead).
 *
 * This implementation calls `<callbackURL_base>/userinfo` and returns the
 * profile so that findOrCreateOAuthUser can persist the account.
 */
@Injectable()
export class OAuthStrategy extends PassportStrategy(Strategy, 'oauth2') {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      authorizationURL: 'https://provider.example.com/oauth2/authorize',
      tokenURL: 'https://provider.example.com/oauth2/token',
      clientID: config.get<string>('OAUTH_CLIENT_ID')!,
      clientSecret: config.get<string>('OAUTH_CLIENT_SECRET')!,
      callbackURL: config.get<string>('OAUTH_CALLBACK_URL')!,
      scope: ['openid', 'email', 'profile'],
    } as StrategyOptions);
  }

  async validate(
    accessToken: string,
    _refreshToken: string,
    profile: {
      id: string;
      emails?: { value: string }[];
      displayName?: string;
      photos?: { value: string }[];
      provider: string;
    },
  ) {
    const email = profile.emails?.[0]?.value ?? '';
    const user = await this.usersService.findOrCreateOAuthUser({
      email,
      name: profile.displayName,
      avatarUrl: profile.photos?.[0]?.value,
      provider: profile.provider ?? 'oauth2',
      providerId: profile.id,
    });
    return user;
  }
}
