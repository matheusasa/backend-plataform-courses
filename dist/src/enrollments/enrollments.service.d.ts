import { PrismaService } from '../prisma/prisma.service';
export declare class EnrollmentsService {
    private prisma;
    constructor(prisma: PrismaService);
    enroll(userId: string, courseId: string, expiresAt?: Date): Promise<{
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
    findUserEnrollments(userId: string): Promise<({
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
    hasAccess(userId: string, courseId: string): Promise<boolean>;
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
}
