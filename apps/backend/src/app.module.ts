import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import envConfig from './config/env.config';
import { DatabaseModule } from './database/database.module';
import { RequestLoggerMiddleware } from './middleware/request-logger.middleware';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MembersModule } from './modules/members/members.module';
import { CommunitiesModule } from './modules/communities/communities.module';
import { MembershipsModule } from './modules/memberships/memberships.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ServicesModule } from './modules/services/services.module';
import { EcommerceModule } from './modules/ecommerce/ecommerce.module';
import { ChitsModule } from './modules/chits/chits.module';
import { GoldSchemesModule } from './modules/gold-schemes/gold-schemes.module';
import { LoansModule } from './modules/loans/loans.module';
import { PigmyModule } from './modules/pigmy/pigmy.module';
import { InsuranceModule } from './modules/insurance/insurance.module';
import { InvestmentsModule } from './modules/investments/investments.module';
import { RechargeModule } from './modules/recharge/recharge.module';
import { FastagModule } from './modules/fastag/fastag.module';
import { TravelModule } from './modules/travel/travel.module';
import { AdvertisementsModule } from './modules/advertisements/advertisements.module';
import { SupportModule } from './modules/support/support.module';
import { ReportsModule } from './modules/reports/reports.module';
import { AdminModule } from './modules/admin/admin.module';
import { LoyaltyModule } from './modules/loyalty/loyalty.module';
import { ScanPayModule } from './modules/scan-pay/scan-pay.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [envConfig] }),
    JwtModule.register({ global: true }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    MembersModule,
    CommunitiesModule,
    MembershipsModule,
    PaymentsModule,
    NotificationsModule,
    ServicesModule,
    EcommerceModule,
    ChitsModule,
    GoldSchemesModule,
    LoansModule,
    PigmyModule,
    InsuranceModule,
    InvestmentsModule,
    RechargeModule,
    FastagModule,
    TravelModule,
    AdvertisementsModule,
    SupportModule,
    ReportsModule,
    AdminModule,
    LoyaltyModule,
    ScanPayModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
