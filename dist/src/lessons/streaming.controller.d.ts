import { GcsService } from '../gcs/gcs.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { StreamingTokenService } from './streaming-token.service';
import type { Response, Request } from 'express';
export declare class StreamingController {
    private readonly gcsService;
    private readonly prisma;
    private readonly jwtService;
    private readonly streamingTokenService;
    constructor(gcsService: GcsService, prisma: PrismaService, jwtService: JwtService, streamingTokenService: StreamingTokenService);
    streamProtectedVideo(lessonId: string, token: string, req: Request, res: Response): Promise<void>;
}
