import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import {
  AdminLoginDto,
  CompleteBasicRegistrationDto,
  GoogleAuthDto,
  RequestEmailOtpDto,
  RequestOtpDto,
  VerifyEmailOtpDto,
  VerifyOtpDto,
} from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('otp/request')
  @ApiOperation({ summary: 'Send rate-limited OTP to mobile number' })
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto);
  }

  @Post('otp/verify')
  @ApiOperation({ summary: 'Verify OTP and login or register member in PostgreSQL' })
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }

  @Post('register/basic')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Save basic registration details' })
  completeBasic(@CurrentUser() user: AuthUser, @Body() dto: CompleteBasicRegistrationDto) {
    return this.authService.completeBasicRegistration(user.sub, dto);
  }

  @Post('google')
  @ApiOperation({ summary: 'Login or register with Google Auth (saves to PostgreSQL + welcome bonus points)' })
  googleAuth(@Body() dto: GoogleAuthDto) {
    return this.authService.googleSignInOrRegister(dto);
  }

  @Post('google/link')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Link Google account to mobile-verified customer' })
  linkGoogle(@CurrentUser() user: AuthUser, @Body() dto: GoogleAuthDto) {
    return this.authService.linkGoogleAccount(user.sub, dto);
  }

  @Post('google/login')
  @ApiOperation({ summary: 'Login using Google account' })
  loginGoogle(@Body() dto: GoogleAuthDto) {
    return this.authService.loginWithGoogle(dto);
  }

  @Post('email/request-otp')
  @ApiOperation({ summary: 'Send login code to an already Google-registered email' })
  requestEmailOtp(@Body() dto: RequestEmailOtpDto) {
    return this.authService.requestEmailOtp(dto);
  }

  @Post('email/verify-otp')
  @ApiOperation({ summary: 'Verify email login code and issue JWT session' })
  verifyEmailOtp(@Body() dto: VerifyEmailOtpDto) {
    return this.authService.verifyEmailOtp(dto);
  }

  @Post('admin/login')
  @ApiOperation({ summary: 'Admin & CRM/ERP RBAC login' })
  adminLogin(@Body() dto: AdminLoginDto) {
    return this.authService.adminLogin(dto);
  }
}
