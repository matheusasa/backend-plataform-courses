import { CoursesService } from './courses.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
export declare class CoursesController {
    private coursesService;
    constructor(coursesService: CoursesService);
    findAll(user: any): Promise<({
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
    create(user: any, createCourseDto: CreateCourseDto): Promise<{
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
    update(id: string, user: any, updateCourseDto: UpdateCourseDto): Promise<import("@prisma/client/runtime").GetResult<{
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
    delete(id: string, user: any): Promise<{
        message: string;
    }>;
}
