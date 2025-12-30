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
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SubscriptionsService = class SubscriptionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createPlan(createDto) {
        const { courseIds, ...planData } = createDto;
        const plan = await this.prisma.subscriptionPlan.create({
            data: {
                ...planData,
                features: createDto.features || [],
            },
        });
        if (courseIds && courseIds.length > 0) {
            await this.addCoursesToPlan(plan.id, courseIds);
        }
        return this.findOnePlan(plan.id);
    }
    async findAllPlans(activeOnly = false) {
        return this.prisma.subscriptionPlan.findMany({
            where: activeOnly ? { active: true } : undefined,
            include: {
                subscriptionPlanCourse: {
                    include: {
                        course: {
                            select: {
                                id: true,
                                title: true,
                                thumbnail: true,
                            },
                        },
                    },
                },
                _count: {
                    select: {
                        subscriptions: true,
                    },
                },
            },
            orderBy: {
                price: 'asc',
            },
        });
    }
    async findOnePlan(id) {
        return this.prisma.subscriptionPlan.findUnique({
            where: { id },
            include: {
                subscriptionPlanCourse: {
                    include: {
                        course: true,
                    },
                },
                _count: {
                    select: {
                        subscriptions: true,
                    },
                },
            },
        });
    }
    async updatePlan(id, updateDto) {
        const { courseIds, ...planData } = updateDto;
        const plan = await this.prisma.subscriptionPlan.update({
            where: { id },
            data: planData,
        });
        if (courseIds !== undefined) {
            await this.prisma.subscriptionPlanCourse.deleteMany({
                where: { subscriptionPlanId: id },
            });
            if (courseIds.length > 0) {
                await this.addCoursesToPlan(id, courseIds);
            }
        }
        return this.findOnePlan(id);
    }
    async removePlan(id) {
        await this.prisma.subscription.updateMany({
            where: {
                subscriptionPlanId: id,
                status: 'ACTIVE',
            },
            data: {
                status: 'CANCELED',
                canceledAt: new Date(),
            },
        });
        return this.prisma.subscriptionPlan.delete({
            where: { id },
        });
    }
    async addCoursesToPlan(planId, courseIds) {
        await this.prisma.subscriptionPlanCourse.createMany({
            data: courseIds.map((courseId) => ({
                subscriptionPlanId: planId,
                courseId,
            })),
            skipDuplicates: true,
        });
    }
    async createSubscription(userId, createDto) {
        const plan = await this.prisma.subscriptionPlan.findUnique({
            where: { id: createDto.subscriptionPlanId },
        });
        if (!plan) {
            throw new Error('Subscription plan not found');
        }
        const existing = await this.prisma.subscription.findFirst({
            where: {
                userId,
                subscriptionPlanId: plan.id,
                status: 'ACTIVE',
            },
        });
        if (existing) {
            throw new Error('User already has an active subscription to this plan');
        }
        const now = new Date();
        const periodEnd = new Date(now);
        switch (plan.interval) {
            case 'MONTHLY':
                periodEnd.setMonth(periodEnd.getMonth() + 1);
                break;
            case 'QUARTERLY':
                periodEnd.setMonth(periodEnd.getMonth() + 3);
                break;
            case 'YEARLY':
                periodEnd.setFullYear(periodEnd.getFullYear() + 1);
                break;
        }
        return this.prisma.subscription.create({
            data: {
                userId,
                subscriptionPlanId: plan.id,
                status: plan.trialDays > 0 ? 'TRIAL' : 'ACTIVE',
                currentPeriodStart: now,
                currentPeriodEnd: periodEnd,
                stripeSubscriptionId: createDto.stripeSubscriptionId,
            },
            include: {
                subscriptionPlan: {
                    include: {
                        subscriptionPlanCourse: {
                            include: {
                                course: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async getUserSubscriptions(userId) {
        return this.prisma.subscription.findMany({
            where: { userId },
            include: {
                subscriptionPlan: {
                    include: {
                        subscriptionPlanCourse: {
                            include: {
                                course: {
                                    select: {
                                        id: true,
                                        title: true,
                                        thumbnail: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getActiveSubscription(userId) {
        return this.prisma.subscription.findFirst({
            where: {
                userId,
                status: {
                    in: ['ACTIVE', 'TRIAL'],
                },
                currentPeriodEnd: {
                    gte: new Date(),
                },
            },
            include: {
                subscriptionPlan: {
                    include: {
                        subscriptionPlanCourse: {
                            include: {
                                course: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async cancelSubscription(id, userId) {
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                id,
                userId,
            },
        });
        if (!subscription) {
            throw new Error('Subscription not found');
        }
        if (subscription.status === 'CANCELED') {
            throw new Error('Subscription already canceled');
        }
        return this.prisma.subscription.update({
            where: { id },
            data: {
                status: 'CANCELED',
                canceledAt: new Date(),
            },
        });
    }
    async renewSubscription(id) {
        const subscription = await this.prisma.subscription.findUnique({
            where: { id },
            include: {
                subscriptionPlan: true,
            },
        });
        if (!subscription) {
            throw new Error('Subscription not found');
        }
        const now = new Date();
        const newPeriodEnd = new Date(subscription.currentPeriodEnd);
        switch (subscription.subscriptionPlan.interval) {
            case 'MONTHLY':
                newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 1);
                break;
            case 'QUARTERLY':
                newPeriodEnd.setMonth(newPeriodEnd.getMonth() + 3);
                break;
            case 'YEARLY':
                newPeriodEnd.setFullYear(newPeriodEnd.getFullYear() + 1);
                break;
        }
        return this.prisma.subscription.update({
            where: { id },
            data: {
                currentPeriodStart: subscription.currentPeriodEnd,
                currentPeriodEnd: newPeriodEnd,
                status: 'ACTIVE',
            },
        });
    }
    async hasAccessToCourse(userId, courseId) {
        const enrollment = await this.prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId,
                },
            },
        });
        if (enrollment) {
            if (!enrollment.expiresAt || enrollment.expiresAt > new Date()) {
                return true;
            }
        }
        const activeSubscription = await this.getActiveSubscription(userId);
        if (activeSubscription) {
            const hasCourseinPlan = activeSubscription.subscriptionPlan.subscriptionPlanCourse.some((spc) => spc.courseId === courseId);
            if (hasCourseinPlan) {
                return true;
            }
        }
        return false;
    }
    async getAccessibleCourses(userId) {
        const enrollments = await this.prisma.enrollment.findMany({
            where: {
                userId,
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gte: new Date() } },
                ],
            },
            include: {
                course: true,
            },
        });
        const enrolledCourseIds = new Set(enrollments.map((e) => e.course.id));
        const activeSubscription = await this.getActiveSubscription(userId);
        const subscriptionCourses = activeSubscription
            ? activeSubscription.subscriptionPlan.subscriptionPlanCourse.map((spc) => spc.course)
            : [];
        const allCourses = [
            ...enrollments.map((e) => ({ ...e.course, accessType: 'enrollment' })),
            ...subscriptionCourses
                .filter((c) => !enrolledCourseIds.has(c.id))
                .map((c) => ({ ...c, accessType: 'subscription' })),
        ];
        return allCourses;
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map