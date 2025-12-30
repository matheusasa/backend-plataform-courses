import { IsString, IsOptional, IsInt, Min } from 'class-validator';

export class CreateChapterDto {
    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsInt()
    @Min(0)
    order: number;
}

export class UpdateChapterDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    order?: number;
}
