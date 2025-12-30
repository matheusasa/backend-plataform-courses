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
exports.ChaptersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ChaptersService = class ChaptersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(courseId, dto, userId) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            select: { createdById: true },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (course.createdById !== userId) {
            throw new common_1.ForbiddenException('You can only add chapters to your own courses');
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
    async findByCourse(courseId) {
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
    async findOne(id) {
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
            throw new common_1.NotFoundException('Chapter not found');
        }
        return chapter;
    }
    async update(id, dto, userId) {
        const chapter = await this.findOne(id);
        if (chapter.course.createdById !== userId) {
            throw new common_1.ForbiddenException('You can only update chapters in your own courses');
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
    async remove(id, userId) {
        const chapter = await this.findOne(id);
        if (chapter.course.createdById !== userId) {
            throw new common_1.ForbiddenException('You can only delete chapters from your own courses');
        }
        if (chapter.lessons.length > 0) {
            throw new common_1.ForbiddenException('Cannot delete chapter with lessons. Please delete or move lessons first.');
        }
        return this.prisma.chapter.delete({
            where: { id },
        });
    }
    async reorder(courseId, chapterOrders, userId) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            select: { createdById: true },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (course.createdById !== userId) {
            throw new common_1.ForbiddenException('You can only reorder chapters in your own courses');
        }
        await this.prisma.$transaction(chapterOrders.map(({ id, order }) => this.prisma.chapter.update({
            where: { id },
            data: { order },
        })));
        return this.findByCourse(courseId);
    }
};
exports.ChaptersService = ChaptersService;
exports.ChaptersService = ChaptersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ChaptersService);
//# sourceMappingURL=chapters.service.js.map