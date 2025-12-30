import { LessonsService } from './lessons.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { GcsService } from '../gcs/gcs.service';
import { StreamingTokenService } from './streaming-token.service';
export declare class LessonsController {
    private readonly lessonsService;
    private readonly gcsService;
    private readonly streamingTokenService;
    constructor(lessonsService: LessonsService, gcsService: GcsService, streamingTokenService: StreamingTokenService);
    findAll(courseId: string, user: any): Promise<{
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
    findOne(courseId: string, id: string, user: any): Promise<{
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
    generateStreamingToken(lessonId: string, user: any): Promise<{
        token: string;
        streamingUrl: string;
        expiresIn: number;
    }>;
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
    remove(id: string): Promise<{
        message: string;
    }>;
}
