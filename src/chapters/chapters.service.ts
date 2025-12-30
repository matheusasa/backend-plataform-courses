import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChapterDto, UpdateChapterDto } from './dto/chapter.dto';

@Injectable()
export class ChaptersService {
    constructor(private prisma: PrismaService) {}

    // Create a new chapter for a course
    async create(courseId: string, dto: CreateChapterDto, userId: string) {
        // Verify the user owns or is instructor of the course
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            select: { createdById: true },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        if (course.createdById !== userId) {
            throw new ForbiddenException('You can only add chapters to your own courses');
        }

        return this.prisma.chapter.create({
            data: {
                ...dto,
                courseId,
            },
            include: {
                lessons: {
                    orderBy: { order: 'asc' },
                },
            },
        });
    }

    // Get all chapters for a course
    async findByCourse(courseId: string) {
        return this.prisma.chapter.findMany({
            where: { courseId },
            orderBy: { order: 'asc' },
            include: {
                lessons: {
                    orderBy: { order: 'asc' },
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        type: true,
                        duration: true,
                        order: true,
                        isPublished: true,
                    },
                },
            },
        });
    }

    // Get a single chapter by ID
    async findOne(id: string) {
        const chapter = await this.prisma.chapter.findUnique({
            where: { id },
            include: {
                course: {
                    select: {
                        id: true,
                        title: true,
                        createdById: true,
                    },
                },
                lessons: {
                    orderBy: { order: 'asc' },
                },
            },
        });

        if (!chapter) {
            throw new NotFoundException('Chapter not found');
        }

        return chapter;
    }

    // Update a chapter
    async update(id: string, dto: UpdateChapterDto, userId: string) {
        const chapter = await this.findOne(id);

        if (chapter.course.createdById !== userId) {
            throw new ForbiddenException('You can only update chapters in your own courses');
        }

        return this.prisma.chapter.update({
            where: { id },
            data: dto,
            include: {
                lessons: {
                    orderBy: { order: 'asc' },
                },
            },
        });
    }

    // Delete a chapter
    async remove(id: string, userId: string) {
        const chapter = await this.findOne(id);

        if (chapter.course.createdById !== userId) {
            throw new ForbiddenException('You can only delete chapters from your own courses');
        }

        // Check if chapter has lessons
        if (chapter.lessons.length > 0) {
            throw new ForbiddenException('Cannot delete chapter with lessons. Please delete or move lessons first.');
        }

        return this.prisma.chapter.delete({
            where: { id },
        });
    }

    // Reorder chapters in a course
    async reorder(courseId: string, chapterOrders: { id: string; order: number }[], userId: string) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            select: { createdById: true },
        });

        if (!course) {
            throw new NotFoundException('Course not found');
        }

        if (course.createdById !== userId) {
            throw new ForbiddenException('You can only reorder chapters in your own courses');
        }

        // Update all chapter orders in a transaction
        await this.prisma.$transaction(
            chapterOrders.map(({ id, order }) =>
                this.prisma.chapter.update({
                    where: { id },
                    data: { order },
                })
            )
        );

        return this.findByCourse(courseId);
    }
}
