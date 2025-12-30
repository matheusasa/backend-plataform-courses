import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';

@Injectable()
export class CoursesService {
    private readonly logger = new Logger(CoursesService.name);
    
    constructor(private prisma: PrismaService) { }

    async create(userId: string, createCourseDto: CreateCourseDto) {
        this.logger.log(`Creating course for user ${userId}: ${createCourseDto.title}`);
        
        const course = await this.prisma.course.create({
            data: {
                ...createCourseDto,
                createdById: userId,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
        
        this.logger.log(`Course created successfully with ID: ${course.id}`);
        return course;
    }

    async findAll(includeUnpublished = false) {
        const courses = await this.prisma.course.findMany({
            where: includeUnpublished ? {} : { published: true },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                _count: {
                    select: {
                        lessons: true,
                        enrollments: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        
        this.logger.log(`Found ${courses.length} courses (includeUnpublished: ${includeUnpublished})`);
        return courses;
    }

    async findOne(id: string) {
        const course = await this.prisma.course.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                lessons: {
                    orderBy: {
                        order: 'asc',
                    },
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        duration: true,
                        order: true,
                    },
                },
                _count: {
                    select: {
                        enrollments: true,
                    },
                },
            },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        return course;
    }

    async update(id: string, userId: string, updateCourseDto: UpdateCourseDto) {
        const course = await this.prisma.course.findUnique({
            where: { id },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        if (course.createdById !== userId) {
            throw new ForbiddenException('You can only update your own courses');
        }

        return this.prisma.course.update({
            where: { id },
            data: updateCourseDto,
        });
    }

    async delete(id: string, userId: string) {
        const course = await this.prisma.course.findUnique({
            where: { id },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        if (course.createdById !== userId) {
            throw new ForbiddenException('You can only delete your own courses');
        }

        await this.prisma.course.delete({
            where: { id },
        });

        return { message: 'Course deleted successfully' };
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

        // Check if enrollment is still valid
        if (enrollment.expiresAt && enrollment.expiresAt < new Date()) {
            return false;
        }

        return true;
    }
}
