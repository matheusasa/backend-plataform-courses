import { PrismaService } from '../prisma/prisma.service';
import { CreateSubscriptionPlanDto, UpdateSubscriptionPlanDto, CreateSubscriptionDto } from './dto/subscription.dto';
export declare class SubscriptionsService {
    private prisma;
    constructor(prisma: PrismaService);
    createPlan(createDto: CreateSubscriptionPlanDto): Promise<({
        subscriptionPlanCourse: ({
            course: import("@prisma/client/runtime").GetResult<{
                id: string;
                title: string;
                description: string;
                price: number;
                thumbnail: string | null;
                published: boolean;
                createdById: string;
                createdAt: Date;
                updatedAt: Date;
                pricingModel: import(".prisma/client").PricingModel;
                requiresSubscription: boolean;
            }, unknown> & {};
        } & import("@prisma/client/runtime").GetResult<{
            id: string;
            subscriptionPlanId: string;
            courseId: string;
            createdAt: Date;
        }, unknown> & {})[];
        _count: {
            subscriptions: number;
        };
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        name: string;
        description: string | null;
        price: number;
        interval: import(".prisma/client").SubscriptionPlanInterval;
        features: string[];
        active: boolean;
        trialDays: number;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}) | null>;
    findAllPlans(activeOnly?: boolean): Promise<({
        subscriptionPlanCourse: ({
            course: {
                id: string;
                title: string;
                thumbnail: string | null;
            };
        } & import("@prisma/client/runtime").GetResult<{
            id: string;
            subscriptionPlanId: string;
            courseId: string;
            createdAt: Date;
        }, unknown> & {})[];
        _count: {
            subscriptions: number;
        };
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        name: string;
        description: string | null;
        price: number;
        interval: import(".prisma/client").SubscriptionPlanInterval;
        features: string[];
        active: boolean;
        trialDays: number;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {})[]>;
    findOnePlan(id: string): Promise<({
        subscriptionPlanCourse: ({
            course: import("@prisma/client/runtime").GetResult<{
                id: string;
                title: string;
                description: string;
                price: number;
                thumbnail: string | null;
                published: boolean;
                createdById: string;
                createdAt: Date;
                updatedAt: Date;
                pricingModel: import(".prisma/client").PricingModel;
                requiresSubscription: boolean;
            }, unknown> & {};
        } & import("@prisma/client/runtime").GetResult<{
            id: string;
            subscriptionPlanId: string;
            courseId: string;
            createdAt: Date;
        }, unknown> & {})[];
        _count: {
            subscriptions: number;
        };
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        name: string;
        description: string | null;
        price: number;
        interval: import(".prisma/client").SubscriptionPlanInterval;
        features: string[];
        active: boolean;
        trialDays: number;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}) | null>;
    updatePlan(id: string, updateDto: UpdateSubscriptionPlanDto): Promise<({
        subscriptionPlanCourse: ({
            course: import("@prisma/client/runtime").GetResult<{
                id: string;
                title: string;
                description: string;
                price: number;
                thumbnail: string | null;
                published: boolean;
                createdById: string;
                createdAt: Date;
                updatedAt: Date;
                pricingModel: import(".prisma/client").PricingModel;
                requiresSubscription: boolean;
            }, unknown> & {};
        } & import("@prisma/client/runtime").GetResult<{
            id: string;
            subscriptionPlanId: string;
            courseId: string;
            createdAt: Date;
        }, unknown> & {})[];
        _count: {
            subscriptions: number;
        };
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        name: string;
        description: string | null;
        price: number;
        interval: import(".prisma/client").SubscriptionPlanInterval;
        features: string[];
        active: boolean;
        trialDays: number;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}) | null>;
    removePlan(id: string): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        name: string;
        description: string | null;
        price: number;
        interval: import(".prisma/client").SubscriptionPlanInterval;
        features: string[];
        active: boolean;
        trialDays: number;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    private addCoursesToPlan;
    createSubscription(userId: string, createDto: CreateSubscriptionDto): Promise<{
        subscriptionPlan: {
            subscriptionPlanCourse: ({
                course: import("@prisma/client/runtime").GetResult<{
                    id: string;
                    title: string;
                    description: string;
                    price: number;
                    thumbnail: string | null;
                    published: boolean;
                    createdById: string;
                    createdAt: Date;
                    updatedAt: Date;
                    pricingModel: import(".prisma/client").PricingModel;
                    requiresSubscription: boolean;
                }, unknown> & {};
            } & import("@prisma/client/runtime").GetResult<{
                id: string;
                subscriptionPlanId: string;
                courseId: string;
                createdAt: Date;
            }, unknown> & {})[];
        } & import("@prisma/client/runtime").GetResult<{
            id: string;
            name: string;
            description: string | null;
            price: number;
            interval: import(".prisma/client").SubscriptionPlanInterval;
            features: string[];
            active: boolean;
            trialDays: number;
            createdAt: Date;
            updatedAt: Date;
        }, unknown> & {};
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        subscriptionPlanId: string;
        status: import(".prisma/client").SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        canceledAt: Date | null;
        stripeSubscriptionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    getUserSubscriptions(userId: string): Promise<({
        subscriptionPlan: {
            subscriptionPlanCourse: ({
                course: {
                    id: string;
                    title: string;
                    thumbnail: string | null;
                };
            } & import("@prisma/client/runtime").GetResult<{
                id: string;
                subscriptionPlanId: string;
                courseId: string;
                createdAt: Date;
            }, unknown> & {})[];
        } & import("@prisma/client/runtime").GetResult<{
            id: string;
            name: string;
            description: string | null;
            price: number;
            interval: import(".prisma/client").SubscriptionPlanInterval;
            features: string[];
            active: boolean;
            trialDays: number;
            createdAt: Date;
            updatedAt: Date;
        }, unknown> & {};
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        subscriptionPlanId: string;
        status: import(".prisma/client").SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        canceledAt: Date | null;
        stripeSubscriptionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {})[]>;
    getActiveSubscription(userId: string): Promise<({
        subscriptionPlan: {
            subscriptionPlanCourse: ({
                course: import("@prisma/client/runtime").GetResult<{
                    id: string;
                    title: string;
                    description: string;
                    price: number;
                    thumbnail: string | null;
                    published: boolean;
                    createdById: string;
                    createdAt: Date;
                    updatedAt: Date;
                    pricingModel: import(".prisma/client").PricingModel;
                    requiresSubscription: boolean;
                }, unknown> & {};
            } & import("@prisma/client/runtime").GetResult<{
                id: string;
                subscriptionPlanId: string;
                courseId: string;
                createdAt: Date;
            }, unknown> & {})[];
        } & import("@prisma/client/runtime").GetResult<{
            id: string;
            name: string;
            description: string | null;
            price: number;
            interval: import(".prisma/client").SubscriptionPlanInterval;
            features: string[];
            active: boolean;
            trialDays: number;
            createdAt: Date;
            updatedAt: Date;
        }, unknown> & {};
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        subscriptionPlanId: string;
        status: import(".prisma/client").SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        canceledAt: Date | null;
        stripeSubscriptionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}) | null>;
    cancelSubscription(id: string, userId: string): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        subscriptionPlanId: string;
        status: import(".prisma/client").SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        canceledAt: Date | null;
        stripeSubscriptionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    renewSubscription(id: string): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        subscriptionPlanId: string;
        status: import(".prisma/client").SubscriptionStatus;
        currentPeriodStart: Date;
        currentPeriodEnd: Date;
        canceledAt: Date | null;
        stripeSubscriptionId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    hasAccessToCourse(userId: string, courseId: string): Promise<boolean>;
    getAccessibleCourses(userId: string): Promise<{
        accessType: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        description: string;
        price: number;
        thumbnail: string | null;
        published: boolean;
        pricingModel: import(".prisma/client").PricingModel;
        requiresSubscription: boolean;
        createdById: string;
    }[]>;
}
