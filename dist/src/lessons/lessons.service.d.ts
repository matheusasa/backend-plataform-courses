import { PrismaService } from '../prisma/prisma.service';
import { CoursesService } from '../courses/courses.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
export declare class LessonsService {
    private prisma;
    private coursesService;
    constructor(prisma: PrismaService, coursesService: CoursesService);
    create(courseId: string, createLessonDto: CreateLessonDto): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        type: import(".prisma/client").LessonType;
        videoUrl: string | null;
        content: string | null;
        duration: number;
        order: number;
        isPublished: boolean;
        courseId: string;
        chapterId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    findByCourse(courseId: string, userId?: string): Promise<{
        videoUrl: string | null;
        hasVideo: boolean;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        description: string | null;
        type: import(".prisma/client").LessonType;
        content: string | null;
        duration: number;
        order: number;
        isPublished: boolean;
        courseId: string;
        chapterId: string | null;
    }[]>;
    findOne(id: string, userId?: string): Promise<{
        videoUrl: string | null;
        hasVideo: boolean;
        course: import("@prisma/client/runtime").GetResult<{
            id: string;
            title: string;
            description: string;
            price: number;
            thumbnail: string | null;
            published: boolean;
            createdById: string;
            createdAt: Date;
            updatedAt: Date;
            pricingModel: import(".prisma/client").PricingModel;
            requiresSubscription: boolean;
        }, unknown> & {};
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        description: string | null;
        type: import(".prisma/client").LessonType;
        content: string | null;
        duration: number;
        order: number;
        isPublished: boolean;
        courseId: string;
        chapterId: string | null;
    }>;
    update(id: string, updateLessonDto: UpdateLessonDto): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        type: import(".prisma/client").LessonType;
        videoUrl: string | null;
        content: string | null;
        duration: number;
        order: number;
        isPublished: boolean;
        courseId: string;
        chapterId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    delete(id: string): Promise<{
        message: string;
    }>;
}
