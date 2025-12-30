import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EnrollmentsService {
    constructor(private prisma: PrismaService) { }

    async enroll(userId: string, courseId: string, expiresAt?: Date) {
        // Check if already enrolled
        const existing = await this.prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId,
                },
            },
        });

        if (existing) {
            throw new ConflictException('Already enrolled in this course');
        }

        return this.prisma.enrollment.create({
            data: {
                userId,
                courseId,
                expiresAt,
            },
            include: {
                course: true,
            },
        });
    }

    async findUserEnrollments(userId: string) {
        return this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: {
                    include: {
                        lessons: {
                            select: {
                                id: true,
                                title: true,
                                order: true,
                            },
                            orderBy: {
                                order: 'asc',
                            },
                        },
                    },
                },
            },
            orderBy: {
                purchasedAt: 'desc',
            },
        });
    }

    async hasAccess(userId: string, courseId: string): Promise<boolean> {
        const enrollment = await this.prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId,
                },
            },
        });

        if (!enrollment) {
            return false;
        }

        if (enrollment.expiresAt && enrollment.expiresAt < new Date()) {
            return false;
        }

        return true;
    }

    async getCourseEnrollments(courseId: string) {
        return this.prisma.enrollment.findMany({
            where: { courseId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                purchasedAt: 'desc',
            },
        });
    }
}
