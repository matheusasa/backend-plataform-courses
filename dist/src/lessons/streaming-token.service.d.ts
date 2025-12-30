import { PrismaService } from '../prisma/prisma.service';
export declare class StreamingTokenService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    generateToken(userId: string, lessonId: string): Promise<string>;
    validateToken(token: string): Promise<{
        userId: string;
        lessonId: string;
    } | null>;
    isTokenValid(token: string): Promise<boolean>;
    cleanupExpiredTokens(): Promise<number>;
}
