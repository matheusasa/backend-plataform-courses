import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        email: string;
        password: string;
        name: string;
        role?: Role;
    }): Promise<{
        id: string;
        email: string;
        name: string;
        role: Role;
        createdAt: Date;
    }>;
    findOne(id: string): Promise<{
        id: string;
        email: string;
        name: string;
        role: Role;
        createdAt: Date;
    }>;
    findByEmail(email: string): Promise<(import("@prisma/client/runtime").GetResult<{
        id: string;
        email: string;
        password: string;
        name: string;
        role: Role;
        createdAt: Date;
        updatedAt: Date;
    }, unknown> & {}) | null>;
    findAll(): Promise<{
        id: string;
        email: string;
        name: string;
        role: Role;
        createdAt: Date;
    }[]>;
}
