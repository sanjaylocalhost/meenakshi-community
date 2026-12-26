import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { GoogleOAuthController } from './google-oauth.controller';
import {
  EmailIntegrationService,
  SmsIntegrationService,
} from '../../integrations/messaging-and-bbps.service';

@Module({
  controllers: [AuthController, GoogleOAuthController],
  providers: [AuthService, SmsIntegrationService, EmailIntegrationService],
  exports: [AuthService],
})
export class AuthModule {}
