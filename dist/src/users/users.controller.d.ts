import { UsersService } from './users.service';
import { Role } from '@prisma/client';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getCurrentUser(user: any): Promise<{
        id: string;
        email: string;
        name: string;
        role: Role;
        createdAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        email: string;
        name: string;
        role: Role;
        createdAt: Date;
    }[]>;
}
