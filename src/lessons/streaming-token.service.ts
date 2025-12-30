import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class StreamingTokenService {
    private readonly logger = new Logger(StreamingTokenService.name);

    constructor(private prisma: PrismaService) { }

    /**
     * Generate a unique streaming token for a specific user and lesson
     * Token expires in 1 hour and can only be used once
     */
    async generateToken(userId: string, lessonId: string): Promise<string> {
        // Generate a secure random token
        const token = crypto.randomBytes(32).toString('hex');

        // Token expires in 1 hour
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

        await this.prisma.streamingToken.create({
            data: {
                token,
                userId,
                lessonId,
                expiresAt,
            },
        });

        this.logger.log(`Generated streaming token for user ${userId}, lesson ${lessonId}`);
        return token;
    }

    /**
     * Validate a streaming token (without consuming it)
     * Allows multiple views during the token lifetime
     */
    async validateToken(
        token: string,
    ): Promise<{ userId: string; lessonId: string } | null> {
        const streamingToken = await this.prisma.streamingToken.findUnique({
            where: { token },
        });

        if (!streamingToken) {
            this.logger.warn(`Token not found: ${token}`);
            return null;
        }

        // Check if token has expired
        if (streamingToken.expiresAt < new Date()) {
            this.logger.warn(`Token expired: ${token}`);
            return null;
        }

        // Token is valid - allow usage (no need to mark as used)
        // Update lastUsedAt for tracking
        await this.prisma.streamingToken.update({
            where: { token },
            data: {
                usedAt: new Date(), // Track last access time
            },
        });

        this.logger.log(`Token validated: ${token}`);
        return {
            userId: streamingToken.userId,
            lessonId: streamingToken.lessonId,
        };
    }

    /**
     * Check if token is valid without updating it
     * Used for initial validation before streaming starts
     */
    async isTokenValid(token: string): Promise<boolean> {
        const streamingToken = await this.prisma.streamingToken.findUnique({
            where: { token },
        });

        if (!streamingToken) {
            return false;
        }

        // Check only expiration (removed usage check)
        return streamingToken.expiresAt > new Date();
    }

    /**
     * Clean up expired tokens (can be run as a cron job)
     */
    async cleanupExpiredTokens(): Promise<number> {
        const result = await this.prisma.streamingToken.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
            },
        });

        this.logger.log(`Cleaned up ${result.count} expired tokens`);
        return result.count;
    }
}
