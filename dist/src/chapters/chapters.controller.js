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
exports.ChapterController = exports.ChaptersController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const chapters_service_1 = require("./chapters.service");
const chapter_dto_1 = require("./dto/chapter.dto");
let ChaptersController = class ChaptersController {
    chaptersService;
    constructor(chaptersService) {
        this.chaptersService = chaptersService;
    }
    async create(courseId, createChapterDto, req) {
        return this.chaptersService.create(courseId, createChapterDto, req.user.userId);
    }
    async findAll(courseId) {
        return this.chaptersService.findByCourse(courseId);
    }
    async reorder(courseId, body, req) {
        return this.chaptersService.reorder(courseId, body.chapters, req.user.userId);
    }
};
exports.ChaptersController = ChaptersController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, chapter_dto_1.CreateChapterDto, Object]),
    __metadata("design:returntype", Promise)
], ChaptersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChaptersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Put)('reorder'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ChaptersController.prototype, "reorder", null);
exports.ChaptersController = ChaptersController = __decorate([
    (0, common_1.Controller)('courses/:courseId/chapters'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [chapters_service_1.ChaptersService])
], ChaptersController);
let ChapterController = class ChapterController {
    chaptersService;
    constructor(chaptersService) {
        this.chaptersService = chaptersService;
    }
    async findOne(id) {
        return this.chaptersService.findOne(id);
    }
    async update(id, updateChapterDto, req) {
        return this.chaptersService.update(id, updateChapterDto, req.user.userId);
    }
    async remove(id, req) {
        return this.chaptersService.remove(id, req.user.userId);
    }
};
exports.ChapterController = ChapterController;
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ChapterController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, chapter_dto_1.UpdateChapterDto, Object]),
    __metadata("design:returntype", Promise)
], ChapterController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ChapterController.prototype, "remove", null);
exports.ChapterController = ChapterController = __decorate([
    (0, common_1.Controller)('chapters'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [chapters_service_1.ChaptersService])
], ChapterController);
//# sourceMappingURL=chapters.controller.js.map