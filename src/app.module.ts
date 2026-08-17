import { Module } from '@nestjs/common';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AccountModule } from './account/account.module';
import { typeOrmConfig } from './utils/typeorm/typeorm.config';
import { VehicleModule } from './vehicle/vehicle.module';
import { userCred } from './utils/entities/cred.entity';
import { userDetails } from './utils/entities/user.entity';
import { roleDetails } from './utils/entities/role.entity';
import { vehicleDetails } from './utils/entities/vehicle.entity';
import { bookingDetails } from './utils/entities/booking.entity';
import { BookingModule } from './booking/booking.module';
import { refreshTokenDetails } from './utils/entities/refresh.entity';
import { invoiceDetails } from './utils/entities/invoice.entity';
import { BillingModule } from './billing/billing.module';

@Module({
  imports: [

    ConfigModule.forRoot({ //to use .env
      isGlobal: true,
    }),

    JwtModule.registerAsync({
      inject: [ConfigService],
      global: true,
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET_KEY'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRESAT') as any}
      })
    }), // jwt module config

    TypeOrmModule.forRootAsync({ //typrOrm(db) connection est.
      inject:[ConfigService],
      useFactory: (configService:ConfigService) => ({
        ...typeOrmConfig(configService),      
        entities:[userCred, userDetails, roleDetails, vehicleDetails, bookingDetails, refreshTokenDetails, invoiceDetails], // entities used
      })
    }),
    UserModule,
    AccountModule,
    VehicleModule,
    BookingModule,
    BillingModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
