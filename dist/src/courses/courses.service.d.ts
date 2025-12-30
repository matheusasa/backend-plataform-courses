import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
export declare class CoursesService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    create(userId: string, createCourseDto: CreateCourseDto): Promise<{
        createdBy: {
            id: string;
            name: string;
            email: string;
        };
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
    }, unknown> & {}>;
    findAll(includeUnpublished?: boolean): Promise<({
        createdBy: {
            id: string;
            name: string;
        };
        _count: {
            lessons: number;
            enrollments: number;
        };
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
    }, unknown> & {})[]>;
    findOne(id: string): Promise<{
        createdBy: {
            id: string;
            name: string;
            email: string;
        };
        lessons: {
            id: string;
            title: string;
            description: string | null;
            duration: number;
            order: number;
        }[];
        _count: {
            enrollments: number;
        };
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
    }, unknown> & {}>;
    update(id: string, userId: string, updateCourseDto: UpdateCourseDto): Promise<import("@prisma/client/runtime").GetResult<{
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
    }, unknown> & {}>;
    delete(id: string, userId: string): Promise<{
        message: string;
    }>;
    hasAccess(userId: string, courseId: string): Promise<boolean>;
}
