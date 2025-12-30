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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LessonsController = void 0;
const common_1 = require("@nestjs/common");
const lessons_service_1 = require("./lessons.service");
const lesson_dto_1 = require("./dto/lesson.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const gcs_service_1 = require("../gcs/gcs.service");
const streaming_token_service_1 = require("./streaming-token.service");
let LessonsController = class LessonsController {
    lessonsService;
    gcsService;
    streamingTokenService;
    constructor(lessonsService, gcsService, streamingTokenService) {
        this.lessonsService = lessonsService;
        this.gcsService = gcsService;
        this.streamingTokenService = streamingTokenService;
    }
    async findAll(courseId, user) {
        console.log('[LessonsController] findAll - User:', user, 'CourseId:', courseId);
        const userId = user?.userId;
        const lessons = await this.lessonsService.findByCourse(courseId, userId);
        return lessons;
    }
    async findOne(courseId, id, user) {
        console.log('[LessonsController] findOne - User:', user, 'LessonId:', id);
        const userId = user?.userId;
        const lesson = await this.lessonsService.findOne(id, userId);
        return lesson;
    }
    async generateStreamingToken(lessonId, user) {
        console.log('[LessonsController] generateStreamingToken - User:', user, 'LessonId:', lessonId);
        const userId = user?.userId;
        const lesson = await this.lessonsService.findOne(lessonId, userId);
        if (!lesson.videoUrl) {
            throw new Error('No video available for this lesson');
        }
        const token = await this.streamingTokenService.generateToken(userId, lessonId);
        return {
            token,
            streamingUrl: `/api/streaming/video/${lessonId}?token=${token}`,
            expiresIn: 3600,
        };
    }
    create(courseId, createLessonDto) {
        return this.lessonsService.create(courseId, createLessonDto);
    }
    update(id, updateLessonDto) {
        return this.lessonsService.update(id, updateLessonDto);
    }
    async remove(id) {
        const lesson = await this.lessonsService.findOne(id);
        if (lesson.videoUrl) {
            try {
                await this.gcsService.deleteFile(lesson.videoUrl);
            }
            catch (error) {
                console.error('Error deleting video from GCS:', error);
            }
        }
        return this.lessonsService.delete(id);
    }
};
exports.LessonsController = LessonsController;
__decorate([
    (0, common_1.Get)('courses/:courseId/lessons'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/lessons/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)('lessons/:id/streaming-token'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "generateStreamingToken", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/lessons'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, lesson_dto_1.CreateLessonDto]),
    __metadata("design:returntype", void 0)
], LessonsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)('lessons/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, lesson_dto_1.UpdateLessonDto]),
    __metadata("design:returntype", void 0)
], LessonsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('lessons/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LessonsController.prototype, "remove", null);
exports.LessonsController = LessonsController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [lessons_service_1.LessonsService,
        gcs_service_1.GcsService,
        streaming_token_service_1.StreamingTokenService])
], LessonsController);
//# sourceMappingURL=lessons.controller.js.map