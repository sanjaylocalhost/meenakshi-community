import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class RequestOtpDto {
  @ApiProperty({ example: '+919876543210' })
  @IsString()
  @Matches(/^\+?[1-9]\d{9,14}$/, { message: 'Enter a valid mobile number with country code' })
  mobile!: string;

  @ApiProperty({ required: false, default: 'LOGIN' })
  @IsOptional()
  @IsString()
  purpose?: string;
}

export class VerifyOtpDto {
  @ApiProperty({ example: '+919876543210' })
  @IsString()
  @Matches(/^\+?[1-9]\d{9,14}$/)
  mobile!: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  otp!: string;

  @ApiProperty({ required: false, example: 'Priya Sharma' })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiProperty({ required: false, example: 'UC-PRIYA-101' })
  @IsOptional()
  @IsString()
  referralCode?: string;
}

export class GoogleAuthDto {
  @ApiProperty({ required: false, description: 'Google OAuth ID token from mobile/web client' })
  @IsOptional()
  @IsString()
  idToken?: string;

  @ApiProperty({ required: false, example: 'member@gmail.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ required: false, example: 'Aarav Patel' })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiProperty({ required: false, example: '+919876500001' })
  @IsOptional()
  @IsString()
  mobile?: string;

  @ApiProperty({ required: false, example: 'UC-PRIYA-101' })
  @IsOptional()
  @IsString()
  referralCode?: string;
}

export class AdminLoginDto {
  @ApiProperty({ example: 'superadmin@unitycommunity.in' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'Admin@123' })
  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class RequestEmailOtpDto {
  @ApiProperty({ example: 'priya.sharma@gmail.com' })
  @IsEmail()
  email!: string;
}

export class VerifyEmailOtpDto {
  @ApiProperty({ example: 'priya.sharma@gmail.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  otp!: string;
}

export class CompleteBasicRegistrationDto {
  @ApiProperty({ example: 'Priya Sharma' })
  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @ApiProperty({ example: 'priya@example.in' })
  @IsEmail()
  email!: string;

  @ApiProperty({ required: false, example: '1993-05-14' })
  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  occupation?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  address?: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
}
