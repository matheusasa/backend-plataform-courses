import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/payment.dto';
export declare class PaymentsController {
    private paymentsService;
    constructor(paymentsService: PaymentsService);
    createPayment(user: any, createPaymentDto: CreatePaymentDto): Promise<import("@prisma/client/runtime").GetResult<{
        id: string;
        userId: string;
        courseId: string;
        amount: number;
        status: import(".prisma/client").PaymentStatus;
        provider: string;
        externalId: string | null;
        metadata: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}>;
    getUserPayments(user: any): Promise<({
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
        status: import(".prisma/client").PaymentStatus;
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
        status: import(".prisma/client").PaymentStatus;
        provider: string;
        externalId: string | null;
        metadata: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {})[]>;
    handleWebhook(provider: string, payload: any, headers: any): Promise<{
        received: boolean;
    }>;
}
