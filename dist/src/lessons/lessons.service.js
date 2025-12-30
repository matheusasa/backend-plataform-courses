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
exports.LessonsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const courses_service_1 = require("../courses/courses.service");
let LessonsService = class LessonsService {
    prisma;
    coursesService;
    constructor(prisma, coursesService) {
        this.prisma = prisma;
        this.coursesService = coursesService;
    }
    async create(courseId, createLessonDto) {
        await this.coursesService.findOne(courseId);
        return this.prisma.lesson.create({
            data: {
                ...createLessonDto,
                courseId,
            },
        });
    }
    async findByCourse(courseId, userId) {
        console.log('[LessonsService] findByCourse - userId:', userId, 'courseId:', courseId);
        const lessons = await this.prisma.lesson.findMany({
            where: { courseId },
            orderBy: { order: 'asc' },
        });
        if (userId) {
            const hasAccess = await this.coursesService.hasAccess(userId, courseId);
            console.log('[LessonsService] User has access:', hasAccess);
            return lessons.map((lesson) => ({
                ...lesson,
                videoUrl: hasAccess && lesson.videoUrl ? 'PROTECTED' : null,
                hasVideo: !!lesson.videoUrl,
            }));
        }
        console.log('[LessonsService] No userId provided, hiding video URLs');
        return lessons.map((lesson) => ({
            ...lesson,
            videoUrl: null,
            hasVideo: false,
        }));
    }
    async findOne(id, userId) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id },
            include: {
                course: true,
            },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        if (userId) {
            const hasAccess = await this.coursesService.hasAccess(userId, lesson.courseId);
            if (!hasAccess) {
                return { ...lesson, videoUrl: null, hasVideo: false };
            }
            return {
                ...lesson,
                videoUrl: lesson.videoUrl ? 'PROTECTED' : null,
                hasVideo: !!lesson.videoUrl,
            };
        }
        else {
            return { ...lesson, videoUrl: null, hasVideo: false };
        }
    }
    async update(id, updateLessonDto) {
        await this.findOne(id);
        return this.prisma.lesson.update({
            where: { id },
            data: updateLessonDto,
        });
    }
    async delete(id) {
        await this.findOne(id);
        await this.prisma.lesson.delete({
            where: { id },
        });
        return { message: 'Lesson deleted successfully' };
    }
};
exports.LessonsService = LessonsService;
exports.LessonsService = LessonsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        courses_service_1.CoursesService])
], LessonsService);
//# sourceMappingURL=lessons.service.js.map