export declare class CreatePaymentDto {
    courseId: string;
    amount: number;
    provider: string;
    metadata?: string;
}
export declare class WebhookDto {
    type: string;
    data?: string;
}
