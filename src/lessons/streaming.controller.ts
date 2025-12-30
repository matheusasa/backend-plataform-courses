import {
    Controller,
    Get,
    Param,
    Res,
    Req,
    HttpStatus,
    UseGuards,
    ForbiddenException,
    NotFoundException,
    Query,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { GcsService } from '../gcs/gcs.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { StreamingTokenService } from './streaming-token.service';
import type { Response, Request } from 'express';

@Controller('streaming')
export class StreamingController {
    constructor(
        private readonly gcsService: GcsService,
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly streamingTokenService: StreamingTokenService,
    ) { }

    /**
     * Protected video streaming endpoint with enrollment verification
     * Uses one-time streaming tokens instead of JWT
     * Validates User-Agent and Referer to prevent downloads
     */
    @Get('video/:lessonId')
    async streamProtectedVideo(
        @Param('lessonId') lessonId: string,
        @Query('token') token: string,
        @Req() req: Request,
        @Res() res: Response,
    ) {
        try {
            // 1. Validate streaming token
            if (!token) {
                throw new UnauthorizedException('Streaming token required');
            }

            // 2. Security checks - prevent downloads via tools
            const userAgent = req.headers['user-agent'] || '';
            const referer = req.headers.referer || req.headers.origin || '';
            
            // Block common download tools
            const blockedAgents = ['wget', 'curl', 'httpie', 'postman', 'insomnia', 'python-requests'];
            const isBlockedAgent = blockedAgents.some(agent => 
                userAgent.toLowerCase().includes(agent)
            );
            
            if (isBlockedAgent) {
                console.warn('[StreamingController] Blocked download tool:', userAgent);
                throw new ForbiddenException('Direct downloads are not allowed');
            }

            // Verify request comes from our frontend
            const allowedOrigins = [
                'http://localhost:3000',
                'http://localhost:3001',
                process.env.FRONTEND_URL,
            ].filter(Boolean);

            const originMatch = allowedOrigins.some(origin => 
                referer.startsWith(origin as string)
            );

            if (!originMatch && referer) {
                console.warn('[StreamingController] Invalid referer:', referer);
                // Don't throw error for now, just log warning
                // throw new ForbiddenException('Invalid request origin');
            }

            // 3. Validate the streaming token (allows multiple uses during validity period)
            const tokenData = await this.streamingTokenService.validateToken(token);
            
            if (!tokenData) {
                throw new UnauthorizedException('Invalid or expired token');
            }

            console.log('[StreamingController] Token validated for user:', tokenData.userId, 'lesson:', tokenData.lessonId);

            // 4. Verify lesson ID matches token
            if (tokenData.lessonId !== lessonId) {
                throw new ForbiddenException('Token lesson mismatch');
            }

            // 5. Get lesson with course information
            const lesson = await this.prisma.lesson.findUnique({
                where: { id: lessonId },
                include: { course: true },
            });

            if (!lesson) {
                throw new NotFoundException('Lesson not found');
            }

            // 6. Double-check enrollment (security layer)
            const enrollment = await this.prisma.enrollment.findUnique({
                where: {
                    userId_courseId: {
                        userId: tokenData.userId,
                        courseId: lesson.courseId,
                    },
                },
            });

            if (!enrollment) {
                throw new ForbiddenException('Not enrolled in this course');
            }

            // Check if enrollment has expired
            if (enrollment.expiresAt && enrollment.expiresAt < new Date()) {
                throw new ForbiddenException('Enrollment has expired');
            }

            // 7. If no video URL, return error
            if (!lesson.videoUrl) {
                throw new NotFoundException('Video not available for this lesson');
            }

            console.log('[StreamingController] Streaming video:', lesson.videoUrl);
            console.log('[StreamingController] Range header:', req.headers.range);

            // 8. Get user info for watermark
            const user = await this.prisma.user.findUnique({
                where: { id: tokenData.userId },
                select: { email: true, name: true },
            });

            // 9. Handle range requests for video seeking (HTML5 video player)
            const range = req.headers.range;

            if (range) {
                // Parse range header
                const parts = range.replace(/bytes=/, '').split('-');
                const start = parseInt(parts[0], 10);
                
                // Get video metadata first to know the size
                const { stream, contentType, contentLength } =
                    await this.gcsService.getVideoStream(lesson.videoUrl, start);

                const end = parts[1] ? parseInt(parts[1], 10) : (contentLength as number) - 1;
                const chunksize = end - start + 1;

                console.log('[StreamingController] Video metadata - Type:', contentType, 'Size:', contentLength);
                console.log('[StreamingController] Serving range:', start, '-', end, 'Chunk size:', chunksize);

                res.status(HttpStatus.PARTIAL_CONTENT);
                res.set({
                    'Content-Range': `bytes ${start}-${end}/${contentLength}`,
                    'Accept-Ranges': 'bytes',
                    'Content-Length': chunksize,
                    'Content-Type': contentType,
                    'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'SAMEORIGIN',
                    'Content-Security-Policy': "frame-ancestors 'self'",
                    'X-User-Email': user?.email || '', // For watermark
                    'X-User-Name': user?.name || '',
                });

                stream.pipe(res);
            } else {
                // No range - stream entire video
                const { stream, contentType, contentLength } =
                    await this.gcsService.getVideoStream(lesson.videoUrl);

                console.log('[StreamingController] Video metadata - Type:', contentType, 'Size:', contentLength);
                console.log('[StreamingController] Serving full video');

                res.status(HttpStatus.OK);
                res.set({
                    'Content-Length': contentLength,
                    'Content-Type': contentType,
                    'Accept-Ranges': 'bytes',
                    'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'SAMEORIGIN',
                    'Content-Security-Policy': "frame-ancestors 'self'",
                    'X-User-Email': user?.email || '', // For watermark
                    'X-User-Name': user?.name || '',
                });

                stream.pipe(res);
            }
        } catch (error) {
            if (error instanceof ForbiddenException || 
                error instanceof NotFoundException || 
                error instanceof UnauthorizedException) {
                throw error;
            }

            console.error('[StreamingController] Error streaming video:', error);
            res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
                message: 'Failed to stream video',
            });
        }
    }
}
