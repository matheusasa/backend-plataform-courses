export declare enum SubscriptionPlanInterval {
    MONTHLY = "MONTHLY",
    QUARTERLY = "QUARTERLY",
    YEARLY = "YEARLY"
}
export declare class CreateSubscriptionPlanDto {
    name: string;
    description?: string;
    price: number;
    interval: SubscriptionPlanInterval;
    features?: string[];
    active?: boolean;
    trialDays?: number;
    courseIds?: string[];
}
export declare class UpdateSubscriptionPlanDto {
    name?: string;
    description?: string;
    price?: number;
    interval?: SubscriptionPlanInterval;
    features?: string[];
    active?: boolean;
    trialDays?: number;
    courseIds?: string[];
}
export declare class CreateSubscriptionDto {
    subscriptionPlanId: string;
    stripeSubscriptionId?: string;
}
