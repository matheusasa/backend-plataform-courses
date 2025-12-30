import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Query,
} from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { GcsService } from '../gcs/gcs.service';
import { StreamingTokenService } from './streaming-token.service';

@Controller()
export class LessonsController {
    constructor(
        private readonly lessonsService: LessonsService,
        private readonly gcsService: GcsService,
        private readonly streamingTokenService: StreamingTokenService,
    ) { }

    // Get all lessons for a course
    @Get('courses/:courseId/lessons')
    @UseGuards(JwtAuthGuard)
    async findAll(@Param('courseId') courseId: string, @CurrentUser() user: any) {
        console.log('[LessonsController] findAll - User:', user, 'CourseId:', courseId);
        const userId = user?.userId;
        const lessons = await this.lessonsService.findByCourse(courseId, userId);

        // Service already returns protected streaming URLs
        return lessons;
    }

    // Get single lesson
    @Get('courses/:courseId/lessons/:id')
    @UseGuards(JwtAuthGuard)
    async findOne(
        @Param('courseId') courseId: string,
        @Param('id') id: string,
        @CurrentUser() user: any,
    ) {
        console.log('[LessonsController] findOne - User:', user, 'LessonId:', id);
        const userId = user?.userId;
        const lesson = await this.lessonsService.findOne(id, userId);

        // Service already returns protected streaming URL
        return lesson;
    }

    // Generate streaming token for a lesson
    @Post('lessons/:id/streaming-token')
    @UseGuards(JwtAuthGuard)
    async generateStreamingToken(
        @Param('id') lessonId: string,
        @CurrentUser() user: any,
    ) {
        console.log('[LessonsController] generateStreamingToken - User:', user, 'LessonId:', lessonId);
        const userId = user?.userId;
        
        // Verify user has access to this lesson
        const lesson = await this.lessonsService.findOne(lessonId, userId);
        if (!lesson.videoUrl) {
            throw new Error('No video available for this lesson');
        }

        // Generate one-time streaming token
        const token = await this.streamingTokenService.generateToken(userId, lessonId);
        
        return {
            token,
            streamingUrl: `/api/streaming/video/${lessonId}?token=${token}`,
            expiresIn: 3600, // 1 hour in seconds
        };
    }

    // Create lesson (admin only)
    @Post('courses/:courseId/lessons')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    create(
        @Param('courseId') courseId: string,
        @Body() createLessonDto: CreateLessonDto,
    ) {
        return this.lessonsService.create(courseId, createLessonDto);
    }

    // Update lesson (admin only)
    @Put('lessons/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    update(@Param('id') id: string, @Body() updateLessonDto: UpdateLessonDto) {
        return this.lessonsService.update(id, updateLessonDto);
    }

    // Delete lesson (admin only)
    @Delete('lessons/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    async remove(@Param('id') id: string) {
        // Delete video from GCS if exists
        const lesson = await this.lessonsService.findOne(id);
        if (lesson.videoUrl) {
            try {
                await this.gcsService.deleteFile(lesson.videoUrl);
            } catch (error) {
                console.error('Error deleting video from GCS:', error);
            }
        }

        return this.lessonsService.delete(id);
    }
}
