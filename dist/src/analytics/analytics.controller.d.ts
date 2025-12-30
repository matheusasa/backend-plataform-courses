import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getRevenue(period?: 'day' | 'week' | 'month' | 'year', limit?: string): Promise<{
        period: string;
        revenue: number;
        payments: number;
        enrollments: number;
    }[]>;
    getOverview(): Promise<{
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
}
