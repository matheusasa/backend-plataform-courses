import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
    constructor(private prisma: PrismaService) {}

    async getRevenueData(period: 'day' | 'week' | 'month' | 'year', limit: number) {
        const now = new Date();
        let startDate: Date;
        let groupFormat: string;
        let dateFormat: string;

        // Determine date range and grouping
        switch (period) {
            case 'day':
                startDate = new Date(now.getTime() - limit * 24 * 60 * 60 * 1000);
                groupFormat = 'YYYY-MM-DD';
                dateFormat = '%Y-%m-%d';
                break;
            case 'week':
                startDate = new Date(now.getTime() - limit * 7 * 24 * 60 * 60 * 1000);
                groupFormat = 'YYYY-WW';
                dateFormat = '%Y-%W';
                break;
            case 'year':
                startDate = new Date(now.getFullYear() - limit, 0, 1);
                groupFormat = 'YYYY';
                dateFormat = '%Y';
                break;
            case 'month':
            default:
                startDate = new Date(now.getFullYear(), now.getMonth() - limit, 1);
                groupFormat = 'YYYY-MM';
                dateFormat = '%Y-%m';
                break;
        }

        // Get payments grouped by period
        const payments = await this.prisma.$queryRaw<Array<{ period: string; revenue: number; count: number }>>`
            SELECT 
                TO_CHAR("createdAt", ${dateFormat}) as period,
                SUM("amount")::float as revenue,
                COUNT(*)::int as count
            FROM "payments"
            WHERE "createdAt" >= ${startDate}
                AND "status" = 'COMPLETED'
            GROUP BY period
            ORDER BY period ASC
        `;

        // Get enrollments for the same period
        const enrollments = await this.prisma.$queryRaw<Array<{ period: string; count: number }>>`
            SELECT 
                TO_CHAR("purchasedAt", ${dateFormat}) as period,
                COUNT(*)::int as count
            FROM "enrollments"
            WHERE "purchasedAt" >= ${startDate}
            GROUP BY period
            ORDER BY period ASC
        `;

        // Merge data
        const revenueMap = new Map(payments.map(p => [p.period, p]));
        const enrollmentMap = new Map(enrollments.map(e => [e.period, e.count]));

        // Generate all periods in range
        const result: Array<{ period: string; revenue: number; payments: number; enrollments: number }> = [];
        let currentDate = new Date(startDate);
        
        while (currentDate <= now) {
            let periodKey: string;
            let displayLabel: string;

            switch (period) {
                case 'day':
                    periodKey = currentDate.toISOString().split('T')[0];
                    displayLabel = new Intl.DateTimeFormat('pt-BR', { 
                        day: '2-digit', 
                        month: 'short' 
                    }).format(currentDate);
                    currentDate.setDate(currentDate.getDate() + 1);
                    break;
                case 'week':
                    const year = currentDate.getFullYear();
                    const week = this.getWeekNumber(currentDate);
                    periodKey = `${year}-${week.toString().padStart(2, '0')}`;
                    displayLabel = `Sem ${week}`;
                    currentDate.setDate(currentDate.getDate() + 7);
                    break;
                case 'year':
                    periodKey = currentDate.getFullYear().toString();
                    displayLabel = periodKey;
                    currentDate.setFullYear(currentDate.getFullYear() + 1);
                    break;
                case 'month':
                default:
                    periodKey = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}`;
                    displayLabel = new Intl.DateTimeFormat('pt-BR', { 
                        month: 'short', 
                        year: 'numeric' 
                    }).format(currentDate);
                    currentDate.setMonth(currentDate.getMonth() + 1);
                    break;
            }

            const revenueData = revenueMap.get(periodKey);
            result.push({
                period: displayLabel,
                revenue: revenueData?.revenue || 0,
                payments: revenueData?.count || 0,
                enrollments: enrollmentMap.get(periodKey) || 0,
            });
        }

        return result;
    }

    async getOverviewStats() {
        const [
            totalRevenue,
            totalEnrollments,
            totalCourses,
            activeStudents,
            recentPayments,
        ] = await Promise.all([
            // Total revenue from completed payments
            this.prisma.payment.aggregate({
                where: { status: 'COMPLETED' },
                _sum: { amount: true },
            }),
            // Total enrollments
            this.prisma.enrollment.count(),
            // Total courses
            this.prisma.course.count(),
            // Unique students with enrollments
            this.prisma.enrollment.findMany({
                select: { userId: true },
                distinct: ['userId'],
            }),
            // Recent payments
            this.prisma.payment.findMany({
                where: { status: 'COMPLETED' },
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: {
                        select: { name: true, email: true },
                    },
                },
            }),
        ]);

        // Calculate growth (last 30 days vs previous 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

        const [revenueLastMonth, revenuePreviousMonth, enrollmentsLastMonth, enrollmentsPreviousMonth] = await Promise.all([
            this.prisma.payment.aggregate({
                where: {
                    status: 'COMPLETED',
                    createdAt: { gte: thirtyDaysAgo },
                },
                _sum: { amount: true },
            }),
            this.prisma.payment.aggregate({
                where: {
                    status: 'COMPLETED',
                    createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
                },
                _sum: { amount: true },
            }),
            this.prisma.enrollment.count({
                where: { purchasedAt: { gte: thirtyDaysAgo } },
            }),
            this.prisma.enrollment.count({
                where: { purchasedAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
            }),
        ]);

        const calculateGrowth = (current: number, previous: number) => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return ((current - previous) / previous) * 100;
        };

        const revenueGrowth = calculateGrowth(
            revenueLastMonth._sum.amount || 0,
            revenuePreviousMonth._sum.amount || 0
        );

        const enrollmentGrowth = calculateGrowth(
            enrollmentsLastMonth,
            enrollmentsPreviousMonth
        );

        return {
            totalRevenue: totalRevenue._sum.amount || 0,
            totalEnrollments,
            totalCourses,
            activeStudents: activeStudents.length,
            revenueGrowth: revenueGrowth.toFixed(1),
            enrollmentGrowth: enrollmentGrowth.toFixed(1),
            recentPayments: recentPayments.map(p => ({
                id: p.id,
                amount: p.amount,
                createdAt: p.createdAt,
                userName: p.user.name,
                userEmail: p.user.email,
            })),
        };
    }

    private getWeekNumber(date: Date): number {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        const dayNum = d.getUTCDay() || 7;
        d.setUTCDate(d.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    }
}
