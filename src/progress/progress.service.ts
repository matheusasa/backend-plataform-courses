import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProgressDto } from './dto/progress.dto';

@Injectable()
export class ProgressService {
    constructor(private prisma: PrismaService) { }

    async updateProgress(
        userId: string,
        lessonId: string,
        updateProgressDto: UpdateProgressDto,
    ) {
        return this.prisma.progress.upsert({
            where: {
                userId_lessonId: {
                    userId,
                    lessonId,
                },
            },
            update: {
                ...updateProgressDto,
                lastWatchedAt: new Date(),
            },
            create: {
                userId,
                lessonId,
                ...updateProgressDto,
            },
        });
    }

    async getCourseProgress(userId: string, courseId: string) {
        const lessons = await this.prisma.lesson.findMany({
            where: { courseId },
            include: {
                progress: {
                    where: { userId },
                },
            },
            orderBy: { order: 'asc' },
        });

        const totalLessons = lessons.length;
        const completedLessons = lessons.filter(
            (lesson) => lesson.progress[0]?.completed,
        ).length;

        return {
            totalLessons,
            completedLessons,
            progressPercentage:
                totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
            lessons: lessons.map((lesson) => ({
                id: lesson.id,
                title: lesson.title,
                order: lesson.order,
                duration: lesson.duration,
                completed: lesson.progress[0]?.completed || false,
                watchedDuration: lesson.progress[0]?.watchedDuration || 0,
            })),
        };
    }

    async getUserProgress(userId: string) {
        const enrollments = await this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: {
                    include: {
                        lessons: {
                            include: {
                                progress: {
                                    where: { userId },
                                },
                            },
                        },
                    },
                },
            },
        });

        return enrollments.map((enrollment) => {
            const totalLessons = enrollment.course.lessons.length;
            const completedLessons = enrollment.course.lessons.filter(
                (lesson) => lesson.progress[0]?.completed,
            ).length;

            return {
                courseId: enrollment.course.id,
                courseTitle: enrollment.course.title,
                totalLessons,
                completedLessons,
                progressPercentage:
                    totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
            };
        });
    }
}
