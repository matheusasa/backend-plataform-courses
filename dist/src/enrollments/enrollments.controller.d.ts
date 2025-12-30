import { EnrollmentsService } from './enrollments.service';
export declare class EnrollmentsController {
    private enrollmentsService;
    constructor(enrollmentsService: EnrollmentsService);
    getMyEnrollments(user: any): Promise<({
        course: {
            lessons: {
                id: string;
                title: string;
                order: number;
            }[];
        } & import("@prisma/client/runtime").GetResult<{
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
        userId: string;
        courseId: string;
        purchasedAt: Date;
        expiresAt: Date | null;
    }, unknown> & {})[]>;
    getCourseEnrollments(courseId: string): Promise<({
        user: {
            id: string;
            name: string;
            email: string;
        };
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        courseId: string;
        purchasedAt: Date;
        expiresAt: Date | null;
    }, unknown> & {})[]>;
    enroll(user: any, courseId: string): Promise<{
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
        userId: string;
        courseId: string;
        purchasedAt: Date;
        expiresAt: Date | null;
    }, unknown> & {}>;
}
