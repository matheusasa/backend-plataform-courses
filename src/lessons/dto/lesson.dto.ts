import {
    IsString,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsEnum,
    Min,
} from 'class-validator';
import { LessonType } from '@prisma/client';

export class CreateLessonDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsEnum(LessonType)
    @IsOptional()
    type?: LessonType;

    @IsString()
    @IsOptional()
    videoUrl?: string;

    @IsString()
    @IsOptional()
    content?: string;

    @IsString()
    @IsOptional()
    chapterId?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    duration?: number;

    @IsNumber()
    @Min(0)
    order: number;
}

export class UpdateLessonDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsEnum(LessonType)
    @IsOptional()
    type?: LessonType;

    @IsString()
    @IsOptional()
    videoUrl?: string;

    @IsString()
    @IsOptional()
    content?: string;

    @IsString()
    @IsOptional()
    chapterId?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    duration?: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    order?: number;
}
