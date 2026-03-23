import { Controller, Get, UseGuards, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { OAuthGuard } from './guards/oauth.guard';
import { AuthService } from './auth.service';

/**
 * REST endpoints for the OAuth2 redirect flow.
 * These are intentionally REST (not GraphQL) because browsers
 * must follow redirects for OAuth.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Redirect the browser to the OAuth provider */
  @Get('oauth')
  @UseGuards(OAuthGuard)
  initiateOAuth() {
    // Passport handles the redirect; we never get here
  }

  /** OAuth provider redirects back here with an auth code */
  @Get('oauth/callback')
  @UseGuards(OAuthGuard)
  async oauthCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user as any;
    const auth = this.authService.issueToken(
      user._id.toString(),
      user.email,
      user.roles ?? ['user'],
    );
    // Return the JWT as JSON (client can store it)
    res.json(auth);
  }
}
