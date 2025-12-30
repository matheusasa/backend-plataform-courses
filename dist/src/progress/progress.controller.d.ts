import { ProgressService } from './progress.service';
import { UpdateProgressDto } from './dto/progress.dto';
export declare class ProgressController {
    private progressService;
    constructor(progressService: ProgressService);
    getUserProgress(user: any): Promise<{
        courseId: string;
        courseTitle: string;
        totalLessons: number;
        completedLessons: number;
        progressPercentage: number;
    }[]>;
    getCourseProgress(user: any, courseId: string): Promise<{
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
    updateProgress(user: any, lessonId: string, updateProgressDto: UpdateProgressDto): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        lessonId: string;
        completed: boolean;
        watchedDuration: number;
        lastWatchedAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
}
