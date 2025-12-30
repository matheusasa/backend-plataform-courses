import { Module } from '@nestjs/common';
import { ChaptersService } from './chapters.service';
import { ChaptersController, ChapterController } from './chapters.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ChaptersController, ChapterController],
    providers: [ChaptersService],
    exports: [ChaptersService],
})
export class ChaptersModule {}
