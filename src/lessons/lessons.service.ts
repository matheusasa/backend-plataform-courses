import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CoursesService } from '../courses/courses.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';

@Injectable()
export class LessonsService {
    constructor(
        private prisma: PrismaService,
        private coursesService: CoursesService,
    ) { }

    async create(courseId: string, createLessonDto: CreateLessonDto) {
        // Verify course exists
        await this.coursesService.findOne(courseId);

        return this.prisma.lesson.create({
            data: {
                ...createLessonDto,
                courseId,
            },
        });
    }

    async findByCourse(courseId: string, userId?: string) {
        console.log('[LessonsService] findByCourse - userId:', userId, 'courseId:', courseId);
        
        const lessons = await this.prisma.lesson.findMany({
            where: { courseId },
            orderBy: { order: 'asc' },
        });

        // If user is provided, check access
        if (userId) {
            const hasAccess = await this.coursesService.hasAccess(userId, courseId);
            console.log('[LessonsService] User has access:', hasAccess);

            return lessons.map((lesson) => ({
                ...lesson,
                // Indicate if video is available, frontend will request streaming token
                videoUrl: hasAccess && lesson.videoUrl ? 'PROTECTED' : null,
                hasVideo: !!lesson.videoUrl,
            }));
        }

        console.log('[LessonsService] No userId provided, hiding video URLs');
        
        // Public view - hide video URLs
        return lessons.map((lesson) => ({
            ...lesson,
            videoUrl: null,
            hasVideo: false,
        }));
    }

    async findOne(id: string, userId?: string) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id },
            include: {
                course: true,
            },
        });

        if (!lesson) {
            throw new NotFoundException('Lesson not found');
        }

        // Check access for video URL
        if (userId) {
            const hasAccess = await this.coursesService.hasAccess(
                userId,
                lesson.courseId,
            );
            if (!hasAccess) {
                return { ...lesson, videoUrl: null, hasVideo: false };
            }
            // Return indicator that video is available, frontend will request token
            return {
                ...lesson,
                videoUrl: lesson.videoUrl ? 'PROTECTED' : null,
                hasVideo: !!lesson.videoUrl,
            };
        } else {
            return { ...lesson, videoUrl: null, hasVideo: false };
        }
    }

    async update(id: string, updateLessonDto: UpdateLessonDto) {
        await this.findOne(id);

        return this.prisma.lesson.update({
            where: { id },
            data: updateLessonDto,
        });
    }

    async delete(id: string) {
        await this.findOne(id);

        await this.prisma.lesson.delete({
            where: { id },
        });

        return { message: 'Lesson deleted successfully' };
    }
}
