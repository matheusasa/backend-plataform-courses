import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { UploadController } from './upload.controller';
import { GcsModule } from '../gcs/gcs.module';

@Module({
    imports: [
        MulterModule.register({
            storage: require('multer').memoryStorage(), // Use memory storage for GCS
        }),
        GcsModule,
    ],
    controllers: [UploadController],
})
export class UploadModule { }
