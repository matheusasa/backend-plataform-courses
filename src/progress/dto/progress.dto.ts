import { IsBoolean, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateProgressDto {
    @IsBoolean()
    @IsOptional()
    completed?: boolean;

    @IsNumber()
    @Min(0)
    @IsOptional()
    watchedDuration?: number;
}
