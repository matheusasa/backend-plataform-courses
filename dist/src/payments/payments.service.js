"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const enrollments_service_1 = require("../enrollments/enrollments.service");
const client_1 = require("@prisma/client");
let PaymentsService = class PaymentsService {
    prisma;
    enrollmentsService;
    constructor(prisma, enrollmentsService) {
        this.prisma = prisma;
        this.enrollmentsService = enrollmentsService;
    }
    async createPayment(userId, createPaymentDto) {
        return this.prisma.payment.create({
            data: {
                userId,
                ...createPaymentDto,
                status: client_1.PaymentStatus.PENDING,
            },
        });
    }
    async processPayment(paymentId, externalId) {
        const payment = await this.prisma.payment.update({
            where: { id: paymentId },
            data: {
                status: client_1.PaymentStatus.COMPLETED,
                externalId,
            },
        });
        await this.enrollmentsService.enroll(payment.userId, payment.courseId);
        return payment;
    }
    async getUserPayments(userId) {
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
    async handleWebhook(provider, payload) {
        console.log(`Received webhook from ${provider}:`, payload);
        return { received: true };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        enrollments_service_1.EnrollmentsService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map