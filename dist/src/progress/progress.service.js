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
exports.ProgressService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ProgressService = class ProgressService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async updateProgress(userId, lessonId, updateProgressDto) {
        return this.prisma.progress.upsert({
            where: {
                userId_lessonId: {
                    userId,
                    lessonId,
                },
            },
            update: {
                ...updateProgressDto,
                lastWatchedAt: new Date(),
            },
            create: {
                userId,
                lessonId,
                ...updateProgressDto,
            },
        });
    }
    async getCourseProgress(userId, courseId) {
        const lessons = await this.prisma.lesson.findMany({
            where: { courseId },
            include: {
                progress: {
                    where: { userId },
                },
            },
            orderBy: { order: 'asc' },
        });
        const totalLessons = lessons.length;
        const completedLessons = lessons.filter((lesson) => lesson.progress[0]?.completed).length;
        return {
            totalLessons,
            completedLessons,
            progressPercentage: totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
            lessons: lessons.map((lesson) => ({
                id: lesson.id,
                title: lesson.title,
                order: lesson.order,
                duration: lesson.duration,
                completed: lesson.progress[0]?.completed || false,
                watchedDuration: lesson.progress[0]?.watchedDuration || 0,
            })),
        };
    }
    async getUserProgress(userId) {
        const enrollments = await this.prisma.enrollment.findMany({
            where: { userId },
            include: {
                course: {
                    include: {
                        lessons: {
                            include: {
                                progress: {
                                    where: { userId },
                                },
                            },
                        },
                    },
                },
            },
        });
        return enrollments.map((enrollment) => {
            const totalLessons = enrollment.course.lessons.length;
            const completedLessons = enrollment.course.lessons.filter((lesson) => lesson.progress[0]?.completed).length;
            return {
                courseId: enrollment.course.id,
                courseTitle: enrollment.course.title,
                totalLessons,
                completedLessons,
                progressPercentage: totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
            };
        });
    }
};
exports.ProgressService = ProgressService;
exports.ProgressService = ProgressService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProgressService);
//# sourceMappingURL=progress.service.js.map