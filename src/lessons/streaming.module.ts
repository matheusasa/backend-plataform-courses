import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StreamingController } from './streaming.controller';
import { StreamingTokenService } from './streaming-token.service';
import { GcsModule } from '../gcs/gcs.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [
        GcsModule,
        PrismaModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
                },
            }),
            inject: [ConfigService],
        }),
    ],
    controllers: [StreamingController],
    providers: [StreamingTokenService],
    exports: [StreamingTokenService],
})
export class StreamingModule { }
