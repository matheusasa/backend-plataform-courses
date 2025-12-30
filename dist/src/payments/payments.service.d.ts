import { PrismaService } from '../prisma/prisma.service';
import { EnrollmentsService } from '../enrollments/enrollments.service';
import { PaymentStatus } from '@prisma/client';
import { CreatePaymentDto } from './dto/payment.dto';
export declare class PaymentsService {
    private prisma;
    private enrollmentsService;
    constructor(prisma: PrismaService, enrollmentsService: EnrollmentsService);
    createPayment(userId: string, createPaymentDto: CreatePaymentDto): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        courseId: string;
        amount: number;
        status: PaymentStatus;
        provider: string;
        externalId: string | null;
        metadata: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    processPayment(paymentId: string, externalId: string): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        courseId: string;
        amount: number;
        status: PaymentStatus;
        provider: string;
        externalId: string | null;
        metadata: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    getUserPayments(userId: string): Promise<({
        course: {
            id: string;
            title: string;
            thumbnail: string | null;
        };
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        courseId: string;
        amount: number;
        status: PaymentStatus;
        provider: string;
        externalId: string | null;
        metadata: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {})[]>;
    getAllPayments(): Promise<({
        user: {
            id: string;
            name: string;
            email: string;
        };
        course: {
            id: string;
            title: string;
        };
    } & import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        courseId: string;
        amount: number;
        status: PaymentStatus;
        provider: string;
        externalId: string | null;
        metadata: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {})[]>;
    handleWebhook(provider: string, payload: any): Promise<{
        received: boolean;
    }>;
}
