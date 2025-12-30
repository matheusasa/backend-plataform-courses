import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
    CreateSubscriptionPlanDto,
    UpdateSubscriptionPlanDto,
    CreateSubscriptionDto,
} from './dto/subscription.dto';

@Injectable()
export class SubscriptionsService {
    constructor(private prisma: PrismaService) { }

    // ===== SUBSCRIPTION PLANS =====

    async createPlan(createDto: CreateSubscriptionPlanDto) {
        const { courseIds, ...planData } = createDto;

        const plan = await this.prisma.subscriptionPlan.create({
            data: {
                ...planData,
                features: createDto.features || [],
            },
        });

        // Associar cursos ao plano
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

    async findOnePlan(id: string) {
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

    async updatePlan(id: string, updateDto: UpdateSubscriptionPlanDto) {
        const { courseIds, ...planData } = updateDto;

        const plan = await this.prisma.subscriptionPlan.update({
            where: { id },
            data: planData,
        });

        // Atualizar cursos se fornecidos
        if (courseIds !== undefined) {
            // Remover associações antigas
            await this.prisma.subscriptionPlanCourse.deleteMany({
                where: { subscriptionPlanId: id },
            });

            // Adicionar novas
            if (courseIds.length > 0) {
                await this.addCoursesToPlan(id, courseIds);
            }
        }

        return this.findOnePlan(id);
    }

    async removePlan(id: string) {
        // Cancelar todas as assinaturas ativas deste plano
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

        // Deletar o plano (cascade vai remover as relações)
        return this.prisma.subscriptionPlan.delete({
            where: { id },
        });
    }

    private async addCoursesToPlan(planId: string, courseIds: string[]) {
        await this.prisma.subscriptionPlanCourse.createMany({
            data: courseIds.map((courseId) => ({
                subscriptionPlanId: planId,
                courseId,
            })),
            skipDuplicates: true,
        });
    }

    // ===== USER SUBSCRIPTIONS =====

    async createSubscription(userId: string, createDto: CreateSubscriptionDto) {
        const plan = await this.prisma.subscriptionPlan.findUnique({
            where: { id: createDto.subscriptionPlanId },
        });

        if (!plan) {
            throw new Error('Subscription plan not found');
        }

        // Verificar se já tem assinatura ativa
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

        // Calcular período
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

        // Criar assinatura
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

    async getUserSubscriptions(userId: string) {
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

    async getActiveSubscription(userId: string) {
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

    async cancelSubscription(id: string, userId: string) {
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

    async renewSubscription(id: string) {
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

    // ===== ACCESS CONTROL =====

    async hasAccessToCourse(userId: string, courseId: string): Promise<boolean> {
        // Verificar se tem enrollment direto
        const enrollment = await this.prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId,
                },
            },
        });

        if (enrollment) {
            // Verificar se não expirou
            if (!enrollment.expiresAt || enrollment.expiresAt > new Date()) {
                return true;
            }
        }

        // Verificar se tem assinatura ativa que inclui este curso
        const activeSubscription = await this.getActiveSubscription(userId);

        if (activeSubscription) {
            const hasCourseinPlan =
                activeSubscription.subscriptionPlan.subscriptionPlanCourse.some(
                    (spc) => spc.courseId === courseId,
                );

            if (hasCourseinPlan) {
                return true;
            }
        }

        return false;
    }

    async getAccessibleCourses(userId: string) {
        // Cursos com enrollment direto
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

        const enrolledCourseIds = new Set(
            enrollments.map((e) => e.course.id),
        );

        // Cursos da assinatura ativa
        const activeSubscription = await this.getActiveSubscription(userId);
        const subscriptionCourses = activeSubscription
            ? activeSubscription.subscriptionPlan.subscriptionPlanCourse.map(
                (spc) => spc.course,
            )
            : [];

        // Combinar sem duplicatas
        const allCourses = [
            ...enrollments.map((e) => ({ ...e.course, accessType: 'enrollment' })),
            ...subscriptionCourses
                .filter((c) => !enrolledCourseIds.has(c.id))
                .map((c) => ({ ...c, accessType: 'subscription' })),
        ];

        return allCourses;
    }
}
