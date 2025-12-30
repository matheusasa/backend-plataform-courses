import { PrismaService } from '../prisma/prisma.service';
import { CreateChapterDto, UpdateChapterDto } from './dto/chapter.dto';
export declare class ChaptersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(courseId: string, dto: CreateChapterDto, userId: string): Promise<{
        lessons: (import("@prisma/client/runtime").GetResult<{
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
        }, unknown> & {})[];
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        order: number;
        courseId: string;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    findByCourse(courseId: string): Promise<({
        lessons: {
            id: string;
            title: string;
            description: string | null;
            type: import(".prisma/client").LessonType;
            duration: number;
            order: number;
            isPublished: boolean;
        }[];
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        order: number;
        courseId: string;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {})[]>;
    findOne(id: string): Promise<{
        course: {
            id: string;
            title: string;
            createdById: string;
        };
        lessons: (import("@prisma/client/runtime").GetResult<{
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
        }, unknown> & {})[];
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        order: number;
        courseId: string;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    update(id: string, dto: UpdateChapterDto, userId: string): Promise<{
        lessons: (import("@prisma/client/runtime").GetResult<{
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
        }, unknown> & {})[];
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        order: number;
        courseId: string;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    remove(id: string, userId: string): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        order: number;
        courseId: string;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    reorder(courseId: string, chapterOrders: {
        id: string;
        order: number;
    }[], userId: string): Promise<({
        lessons: {
            id: string;
            title: string;
            description: string | null;
            type: import(".prisma/client").LessonType;
            duration: number;
            order: number;
            isPublished: boolean;
        }[];
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        order: number;
        courseId: string;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {})[]>;
}
