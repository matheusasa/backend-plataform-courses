import { IsString, IsNumber, IsEnum, IsOptional, IsArray, IsBoolean, IsInt } from 'class-validator';

export enum SubscriptionPlanInterval {
    MONTHLY = 'MONTHLY',
    QUARTERLY = 'QUARTERLY',
    YEARLY = 'YEARLY',
}

export class CreateSubscriptionPlanDto {
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNumber()
    price: number;

    @IsEnum(SubscriptionPlanInterval)
    interval: SubscriptionPlanInterval;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    features?: string[];

    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @IsInt()
    trialDays?: number;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    courseIds?: string[]; // IDs dos cursos incluídos neste plano
}

export class UpdateSubscriptionPlanDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsNumber()
    price?: number;

    @IsOptional()
    @IsEnum(SubscriptionPlanInterval)
    interval?: SubscriptionPlanInterval;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    features?: string[];

    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @IsInt()
    trialDays?: number;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    courseIds?: string[];
}

export class CreateSubscriptionDto {
    @IsString()
    subscriptionPlanId: string;

    @IsOptional()
    @IsString()
    stripeSubscriptionId?: string;
}
