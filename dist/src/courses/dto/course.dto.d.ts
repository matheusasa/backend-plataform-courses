export declare enum PricingModel {
    ONE_TIME_PURCHASE = "ONE_TIME_PURCHASE",
    SUBSCRIPTION_ONLY = "SUBSCRIPTION_ONLY",
    BOTH = "BOTH"
}
export declare class CreateCourseDto {
    title: string;
    description: string;
    price: number;
    thumbnail?: string;
    published?: boolean;
    pricingModel?: PricingModel;
    requiresSubscription?: boolean;
}
export declare class UpdateCourseDto {
    title?: string;
    description?: string;
    price?: number;
    thumbnail?: string;
    published?: boolean;
    pricingModel?: PricingModel;
    requiresSubscription?: boolean;
}
