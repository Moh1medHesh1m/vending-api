import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthApplicationService } from '../../application/auth/auth.service';
import { JwtStrategy } from '../../application/auth/jwt.strategy';
import { USER_REPO } from '../../application/ports/user.repo';
import { HASHER } from '../../application/ports/hasher.port';
import { JWT_PORT } from '../../application/ports/jwt.port';
import { InfrastructureModule } from '../../infrastructure/infrastructure.module';
import { ApplicationModule } from '../../application/application.module';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '2h' },
      }),
    }),
    InfrastructureModule,
    ApplicationModule,
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: AuthApplicationService,
      useFactory: (userRepo, hasher, jwt) => new AuthApplicationService(userRepo, hasher, jwt),
      inject: [USER_REPO, HASHER, JWT_PORT],
    },
    JwtStrategy,
  ],
})
export class AuthModule {}
