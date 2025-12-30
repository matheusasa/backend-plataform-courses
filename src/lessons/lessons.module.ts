import { Module } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { LessonsController } from './lessons.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CoursesModule } from '../courses/courses.module';
import { GcsModule } from '../gcs/gcs.module';
import { StreamingModule } from './streaming.module';

@Module({
    imports: [PrismaModule, CoursesModule, GcsModule, StreamingModule],
    controllers: [LessonsController],
    providers: [LessonsService],
    exports: [LessonsService],
})
export class LessonsModule { }
