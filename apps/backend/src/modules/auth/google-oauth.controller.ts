import { Controller, Get, Logger, Query, Res } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Response } from 'express';
import { AuthService } from './auth.service';

@ApiExcludeController()
@Controller('auth')
export class GoogleOAuthController {
  private readonly logger = new Logger(GoogleOAuthController.name);

  constructor(private readonly authService: AuthService) {}

  private parseState(stateRaw?: string): {
    target?: string;
    redirect?: string;
    popup?: boolean;
  } {
    if (!stateRaw) return {};
    try {
      return JSON.parse(Buffer.from(stateRaw, 'base64url').toString('utf8'));
    } catch {
      return {};
    }
  }

  private resolveFallbackRedirect(stateRaw?: string): string {
    const parsed = this.parseState(stateRaw);
    if (typeof parsed.redirect === 'string' && parsed.redirect) return parsed.redirect;
    if (parsed.target === 'mobile') return process.env.MOBILE_WEB_URL || 'http://localhost:8082';
    return process.env.FRONTEND_URL || 'http://localhost:5173';
  }

  private sendRedirectOrPopup(res: Response, redirectUrl: string, isPopup: boolean) {
    if (!isPopup) {
      return res.redirect(redirectUrl);
    }
    const safeUrl = JSON.stringify(redirectUrl);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(`<!doctype html>
<html>
  <head><title>Signing in...</title></head>
  <body style="font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0;background:#f5f7fc;color:#0f172a;">
    <div style="text-align:center;">
      <p style="font-weight:700;">Completing Google sign-in...</p>
      <script>
        (function () {
          var targetUrl = ${safeUrl};
          try {
            if (typeof BroadcastChannel !== 'undefined') {
              var ch = new BroadcastChannel('unity_google_auth');
              ch.postMessage({ type: 'UNITY_GOOGLE_AUTH', redirectUrl: targetUrl });
              ch.close();
            }
          } catch (e) {}
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage({ type: 'UNITY_GOOGLE_AUTH', redirectUrl: targetUrl }, '*');
            window.close();
          } else {
            window.location.href = targetUrl;
          }
        })();
      </script>
    </div>
  </body>
</html>`);
  }

  @Get('google')
  redirectToGoogle(
    @Query('target') target: 'admin' | 'mobile' = 'mobile',
    @Query('redirect') redirect: string | undefined,
    @Query('referralCode') referralCode: string | undefined,
    @Query('mobile') mobile: string | undefined,
    @Query('popup') popup: string | undefined,
    @Res() res: Response,
  ) {
    if (target === 'admin') {
      const fallback = redirect || process.env.FRONTEND_URL || 'http://localhost:5173';
      return res.redirect(
        `${fallback}?google_error=${encodeURIComponent('Google OAuth is disabled for Admin CRM. Please sign in with Admin Email and Password.')}`,
      );
    }
    const isPopup = popup === '1' || popup === 'true';
    const url = this.authService.getGoogleAuthUrl('mobile', redirect, referralCode, mobile, isPopup);
    this.logger.log(`Redirecting (mobile, popup=${isPopup}) to Google OAuth`);
    return res.redirect(url);
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Query('error') error: string,
    @Res() res: Response,
  ) {
    const parsedState = this.parseState(state);
    const isPopup = Boolean(parsedState.popup);
    const fallback = this.resolveFallbackRedirect(state);

    if (error || !code) {
      this.logger.warn(`Google OAuth returned error="${error}" codePresent=${Boolean(code)}`);
      return this.sendRedirectOrPopup(
        res,
        `${fallback}?google_error=${encodeURIComponent(error || 'Missing authorization code')}`,
        isPopup,
      );
    }

    try {
      const redirectTarget = await this.authService.handleGoogleOAuthCallback(code, state);
      this.logger.log(`Google OAuth callback succeeded -> ${redirectTarget.split('?')[0]}`);
      return this.sendRedirectOrPopup(res, redirectTarget, isPopup);
    } catch (err) {
      const msg = (err as Error).message;
      this.logger.error(`Google OAuth callback failed: ${msg}`);
      return this.sendRedirectOrPopup(
        res,
        `${fallback}?google_error=${encodeURIComponent(msg)}`,
        isPopup,
      );
    }
  }
}
