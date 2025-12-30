"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StreamingTokenService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StreamingTokenService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const crypto = __importStar(require("crypto"));
let StreamingTokenService = StreamingTokenService_1 = class StreamingTokenService {
    prisma;
    logger = new common_1.Logger(StreamingTokenService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateToken(userId, lessonId) {
        const token = crypto.randomBytes(32).toString('hex');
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
    async validateToken(token) {
        const streamingToken = await this.prisma.streamingToken.findUnique({
            where: { token },
        });
        if (!streamingToken) {
            this.logger.warn(`Token not found: ${token}`);
            return null;
        }
        if (streamingToken.expiresAt < new Date()) {
            this.logger.warn(`Token expired: ${token}`);
            return null;
        }
        await this.prisma.streamingToken.update({
            where: { token },
            data: {
                usedAt: new Date(),
            },
        });
        this.logger.log(`Token validated: ${token}`);
        return {
            userId: streamingToken.userId,
            lessonId: streamingToken.lessonId,
        };
    }
    async isTokenValid(token) {
        const streamingToken = await this.prisma.streamingToken.findUnique({
            where: { token },
        });
        if (!streamingToken) {
            return false;
        }
        return streamingToken.expiresAt > new Date();
    }
    async cleanupExpiredTokens() {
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
};
exports.StreamingTokenService = StreamingTokenService;
exports.StreamingTokenService = StreamingTokenService = StreamingTokenService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StreamingTokenService);
//# sourceMappingURL=streaming-token.service.js.map