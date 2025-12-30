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
exports.StreamingController = void 0;
const common_1 = require("@nestjs/common");
const gcs_service_1 = require("../gcs/gcs.service");
const prisma_service_1 = require("../prisma/prisma.service");
const jwt_1 = require("@nestjs/jwt");
const streaming_token_service_1 = require("./streaming-token.service");
let StreamingController = class StreamingController {
    gcsService;
    prisma;
    jwtService;
    streamingTokenService;
    constructor(gcsService, prisma, jwtService, streamingTokenService) {
        this.gcsService = gcsService;
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.streamingTokenService = streamingTokenService;
    }
    async streamProtectedVideo(lessonId, token, req, res) {
        try {
            if (!token) {
                throw new common_1.UnauthorizedException('Streaming token required');
            }
            const userAgent = req.headers['user-agent'] || '';
            const referer = req.headers.referer || req.headers.origin || '';
            const blockedAgents = ['wget', 'curl', 'httpie', 'postman', 'insomnia', 'python-requests'];
            const isBlockedAgent = blockedAgents.some(agent => userAgent.toLowerCase().includes(agent));
            if (isBlockedAgent) {
                console.warn('[StreamingController] Blocked download tool:', userAgent);
                throw new common_1.ForbiddenException('Direct downloads are not allowed');
            }
            const allowedOrigins = [
                'http://localhost:3000',
                'http://localhost:3001',
                process.env.FRONTEND_URL,
            ].filter(Boolean);
            const originMatch = allowedOrigins.some(origin => referer.startsWith(origin));
            if (!originMatch && referer) {
                console.warn('[StreamingController] Invalid referer:', referer);
            }
            const tokenData = await this.streamingTokenService.validateToken(token);
            if (!tokenData) {
                throw new common_1.UnauthorizedException('Invalid or expired token');
            }
            console.log('[StreamingController] Token validated for user:', tokenData.userId, 'lesson:', tokenData.lessonId);
            if (tokenData.lessonId !== lessonId) {
                throw new common_1.ForbiddenException('Token lesson mismatch');
            }
            const lesson = await this.prisma.lesson.findUnique({
                where: { id: lessonId },
                include: { course: true },
            });
            if (!lesson) {
                throw new common_1.NotFoundException('Lesson not found');
            }
            const enrollment = await this.prisma.enrollment.findUnique({
                where: {
                    userId_courseId: {
                        userId: tokenData.userId,
                        courseId: lesson.courseId,
                    },
                },
            });
            if (!enrollment) {
                throw new common_1.ForbiddenException('Not enrolled in this course');
            }
            if (enrollment.expiresAt && enrollment.expiresAt < new Date()) {
                throw new common_1.ForbiddenException('Enrollment has expired');
            }
            if (!lesson.videoUrl) {
                throw new common_1.NotFoundException('Video not available for this lesson');
            }
            console.log('[StreamingController] Streaming video:', lesson.videoUrl);
            console.log('[StreamingController] Range header:', req.headers.range);
            const user = await this.prisma.user.findUnique({
                where: { id: tokenData.userId },
                select: { email: true, name: true },
            });
            const range = req.headers.range;
            if (range) {
                const parts = range.replace(/bytes=/, '').split('-');
                const start = parseInt(parts[0], 10);
                const { stream, contentType, contentLength } = await this.gcsService.getVideoStream(lesson.videoUrl, start);
                const end = parts[1] ? parseInt(parts[1], 10) : contentLength - 1;
                const chunksize = end - start + 1;
                console.log('[StreamingController] Video metadata - Type:', contentType, 'Size:', contentLength);
                console.log('[StreamingController] Serving range:', start, '-', end, 'Chunk size:', chunksize);
                res.status(common_1.HttpStatus.PARTIAL_CONTENT);
                res.set({
                    'Content-Range': `bytes ${start}-${end}/${contentLength}`,
                    'Accept-Ranges': 'bytes',
                    'Content-Length': chunksize,
                    'Content-Type': contentType,
                    'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'SAMEORIGIN',
                    'Content-Security-Policy': "frame-ancestors 'self'",
                    'X-User-Email': user?.email || '',
                    'X-User-Name': user?.name || '',
                });
                stream.pipe(res);
            }
            else {
                const { stream, contentType, contentLength } = await this.gcsService.getVideoStream(lesson.videoUrl);
                console.log('[StreamingController] Video metadata - Type:', contentType, 'Size:', contentLength);
                console.log('[StreamingController] Serving full video');
                res.status(common_1.HttpStatus.OK);
                res.set({
                    'Content-Length': contentLength,
                    'Content-Type': contentType,
                    'Accept-Ranges': 'bytes',
                    'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'SAMEORIGIN',
                    'Content-Security-Policy': "frame-ancestors 'self'",
                    'X-User-Email': user?.email || '',
                    'X-User-Name': user?.name || '',
                });
                stream.pipe(res);
            }
        }
        catch (error) {
            if (error instanceof common_1.ForbiddenException ||
                error instanceof common_1.NotFoundException ||
                error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            console.error('[StreamingController] Error streaming video:', error);
            res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json({
                statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
                message: 'Failed to stream video',
            });
        }
    }
};
exports.StreamingController = StreamingController;
__decorate([
    (0, common_1.Get)('video/:lessonId'),
    __param(0, (0, common_1.Param)('lessonId')),
    __param(1, (0, common_1.Query)('token')),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], StreamingController.prototype, "streamProtectedVideo", null);
exports.StreamingController = StreamingController = __decorate([
    (0, common_1.Controller)('streaming'),
    __metadata("design:paramtypes", [gcs_service_1.GcsService,
        prisma_service_1.PrismaService,
        jwt_1.JwtService,
        streaming_token_service_1.StreamingTokenService])
], StreamingController);
//# sourceMappingURL=streaming.controller.js.map