import { ChaptersService } from './chapters.service';
import { CreateChapterDto, UpdateChapterDto } from './dto/chapter.dto';
export declare class ChaptersController {
    private readonly chaptersService;
    constructor(chaptersService: ChaptersService);
    create(courseId: string, createChapterDto: CreateChapterDto, req: any): Promise<{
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
    findAll(courseId: string): Promise<({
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
    reorder(courseId: string, body: {
        chapters: {
            id: string;
            order: number;
        }[];
    }, req: any): Promise<({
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
export declare class ChapterController {
    private readonly chaptersService;
    constructor(chaptersService: ChaptersService);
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
    update(id: string, updateChapterDto: UpdateChapterDto, req: any): Promise<{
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
    remove(id: string, req: any): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        title: string;
        description: string | null;
        order: number;
        courseId: string;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
}
