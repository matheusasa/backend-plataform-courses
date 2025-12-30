import { LessonType } from '@prisma/client';
export declare class CreateLessonDto {
    title: string;
    description?: string;
    type?: LessonType;
    videoUrl?: string;
    content?: string;
    chapterId?: string;
    duration?: number;
    order: number;
}
export declare class UpdateLessonDto {
    title?: string;
    description?: string;
    type?: LessonType;
    videoUrl?: string;
    content?: string;
    chapterId?: string;
    duration?: number;
    order?: number;
}
