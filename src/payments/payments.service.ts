import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EnrollmentsService } from '../enrollments/enrollments.service';
import { PaymentStatus } from '@prisma/client';
import { CreatePaymentDto } from './dto/payment.dto';

@Injectable()
export class PaymentsService {
    constructor(
        private prisma: PrismaService,
        private enrollmentsService: EnrollmentsService,
    ) { }

    async createPayment(userId: string, createPaymentDto: CreatePaymentDto) {
        return this.prisma.payment.create({
            data: {
                userId,
                ...createPaymentDto,
                status: PaymentStatus.PENDING,
            },
        });
    }

    async processPayment(paymentId: string, externalId: string) {
        const payment = await this.prisma.payment.update({
            where: { id: paymentId },
            data: {
                status: PaymentStatus.COMPLETED,
                externalId,
            },
        });

        // Create enrollment after successful payment
        await this.enrollmentsService.enroll(payment.userId, payment.courseId);

        return payment;
    }

    async getUserPayments(userId: string) {
        return this.prisma.payment.findMany({
            where: { userId },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                        thumbnail: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async getAllPayments() {
        return this.prisma.payment.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                course: {
                    select: {
                        id: true,
                        title: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    /**
     * Webhook handler for payment providers
     * This is a template - customize based on your provider (Stripe, Mercado Pago, etc)
     */
    async handleWebhook(provider: string, payload: any) {
        // TODO: Implement webhook logic based on provider
        // Example for Stripe:
        // if (provider === 'stripe') {
        //   const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        //   const event = stripe.webhooks.constructEvent(...);
        //   if (event.type === 'payment_intent.succeeded') {
        //     await this.processPayment(...)
        //   }
        // }

        console.log(`Received webhook from ${provider}:`, payload);
        return { received: true };
    }
}
