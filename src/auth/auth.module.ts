import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

/**
 * Authentication feature. JWT signing config is env-driven (never hardcode the
 * secret — docs/CONVENTIONS.md): `JWT_SECRET` and `JWT_EXPIRES_IN`.
 */
@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          // `expiresIn` is a duration string (e.g. "3600s"); its narrow
          // template-literal type isn't inferable from an env string.
          expiresIn: config.get<string>(
            'JWT_EXPIRES_IN',
            '3600s',
          ) as JwtSignOptions['expiresIn'],
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
