import { PrismaService } from '../prisma/prisma.service';
import { UpdateProgressDto } from './dto/progress.dto';
export declare class ProgressService {
    private prisma;
    constructor(prisma: PrismaService);
    updateProgress(userId: string, lessonId: string, updateProgressDto: UpdateProgressDto): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        lessonId: string;
        completed: boolean;
        watchedDuration: number;
        lastWatchedAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    getCourseProgress(userId: string, courseId: string): Promise<{
        totalLessons: number;
        completedLessons: number;
        progressPercentage: number;
        lessons: {
            id: string;
            title: string;
            order: number;
            duration: number;
            completed: boolean;
            watchedDuration: number;
        }[];
    }>;
    getUserProgress(userId: string): Promise<{
        courseId: string;
        courseTitle: string;
        totalLessons: number;
        completedLessons: number;
        progressPercentage: number;
    }[]>;
}
