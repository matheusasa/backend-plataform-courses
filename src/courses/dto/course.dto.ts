import { IsString, IsNumber, IsBoolean, IsOptional, IsEnum } from 'class-validator';

export enum PricingModel {
    ONE_TIME_PURCHASE = 'ONE_TIME_PURCHASE',
    SUBSCRIPTION_ONLY = 'SUBSCRIPTION_ONLY',
    BOTH = 'BOTH',
}

export class CreateCourseDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsNumber()
    price: number;

    @IsOptional()
    @IsString()
    thumbnail?: string;

    @IsOptional()
    @IsBoolean()
    published?: boolean;

    @IsOptional()
    @IsEnum(PricingModel)
    pricingModel?: PricingModel;

    @IsOptional()
    @IsBoolean()
    requiresSubscription?: boolean;
}

export class UpdateCourseDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsNumber()
    price?: number;

    @IsOptional()
    @IsString()
    thumbnail?: string;

    @IsOptional()
    @IsBoolean()
    published?: boolean;

    @IsOptional()
    @IsEnum(PricingModel)
    pricingModel?: PricingModel;

    @IsOptional()
    @IsBoolean()
    requiresSubscription?: boolean;
}
