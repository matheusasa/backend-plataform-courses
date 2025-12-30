import { PrismaService } from '../prisma/prisma.service';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getRevenueData(period: 'day' | 'week' | 'month' | 'year', limit: number): Promise<{
        period: string;
        revenue: number;
        payments: number;
        enrollments: number;
    }[]>;
    getOverviewStats(): Promise<{
        totalRevenue: number;
        totalEnrollments: number;
        totalCourses: number;
        activeStudents: number;
        revenueGrowth: string;
        enrollmentGrowth: string;
        recentPayments: {
            id: string;
            amount: number;
            createdAt: Date;
            userName: string;
            userEmail: string;
        }[];
    }>;
    private getWeekNumber;
}
