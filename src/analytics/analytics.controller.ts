import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) {}

    @Get('revenue')
    async getRevenue(
        @Query('period') period: 'day' | 'week' | 'month' | 'year' = 'month',
        @Query('limit') limit: string = '30',
    ) {
        return this.analyticsService.getRevenueData(period, parseInt(limit));
    }

    @Get('overview')
    async getOverview() {
        return this.analyticsService.getOverviewStats();
    }
}
