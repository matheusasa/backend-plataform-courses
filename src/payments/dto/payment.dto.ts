import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreatePaymentDto {
    @IsString()
    courseId: string;

    @IsNumber()
    @Min(0)
    amount: number;

    @IsString()
    provider: string; // 'stripe', 'mercadopago', etc

    @IsString()
    @IsOptional()
    metadata?: string;
}

export class WebhookDto {
    // This would be customized based on your payment provider
    @IsString()
    type: string;

    @IsString()
    @IsOptional()
    data?: string;
}
