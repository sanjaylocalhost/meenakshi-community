import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaymentGateway } from '@prisma/client';

export class CreatePaymentOrderDto {
  @ApiProperty({ enum: PaymentGateway, example: PaymentGateway.RAZORPAY })
  @IsEnum(PaymentGateway)
  gateway!: PaymentGateway;

  @ApiProperty({ example: 'MEMBERSHIP_FEE' })
  @IsString()
  @IsNotEmpty()
  purpose!: string;

  @ApiProperty({ example: 2150 })
  @IsNumber()
  @Min(1)
  amount!: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  referenceId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}

export class RefundPaymentDto {
  @ApiProperty({ example: 2150 })
  @IsNumber()
  @Min(1)
  amount!: number;

  @ApiProperty({ example: 'Member requested cancellation within 7-day policy' })
  @IsString()
  @IsNotEmpty()
  reason!: string;
}
