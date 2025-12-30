import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Query,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import {
    CreateSubscriptionPlanDto,
    UpdateSubscriptionPlanDto,
    CreateSubscriptionDto,
} from './dto/subscription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('subscriptions')
export class SubscriptionsController {
    constructor(private readonly subscriptionsService: SubscriptionsService) { }

    // ===== SUBSCRIPTION PLANS (Admin Only) =====

    @Post('plans')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    createPlan(@Body() createDto: CreateSubscriptionPlanDto) {
        return this.subscriptionsService.createPlan(createDto);
    }

    @Get('plans')
    findAllPlans(@Query('activeOnly') activeOnly?: string) {
        return this.subscriptionsService.findAllPlans(activeOnly === 'true');
    }

    @Get('plans/:id')
    findOnePlan(@Param('id') id: string) {
        return this.subscriptionsService.findOnePlan(id);
    }

    @Put('plans/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    updatePlan(
        @Param('id') id: string,
        @Body() updateDto: UpdateSubscriptionPlanDto,
    ) {
        return this.subscriptionsService.updatePlan(id, updateDto);
    }

    @Delete('plans/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    removePlan(@Param('id') id: string) {
        return this.subscriptionsService.removePlan(id);
    }

    // ===== USER SUBSCRIPTIONS =====

    @Post()
    @UseGuards(JwtAuthGuard)
    createSubscription(
        @CurrentUser() user: any,
        @Body() createDto: CreateSubscriptionDto,
    ) {
        return this.subscriptionsService.createSubscription(user.id, createDto);
    }

    @Get('my-subscriptions')
    @UseGuards(JwtAuthGuard)
    getUserSubscriptions(@CurrentUser() user: any) {
        return this.subscriptionsService.getUserSubscriptions(user.id);
    }

    @Get('active')
    @UseGuards(JwtAuthGuard)
    getActiveSubscription(@CurrentUser() user: any) {
        return this.subscriptionsService.getActiveSubscription(user.id);
    }

    @Put(':id/cancel')
    @UseGuards(JwtAuthGuard)
    cancelSubscription(@Param('id') id: string, @CurrentUser() user: any) {
        return this.subscriptionsService.cancelSubscription(id, user.id);
    }

    @Put(':id/renew')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    renewSubscription(@Param('id') id: string) {
        return this.subscriptionsService.renewSubscription(id);
    }

    // ===== ACCESS CONTROL =====

    @Get('access/course/:courseId')
    @UseGuards(JwtAuthGuard)
    async checkAccess(
        @Param('courseId') courseId: string,
        @CurrentUser() user: any,
    ) {
        const hasAccess = await this.subscriptionsService.hasAccessToCourse(
            user.id,
            courseId,
        );
        return { hasAccess };
    }

    @Get('accessible-courses')
    @UseGuards(JwtAuthGuard)
    getAccessibleCourses(@CurrentUser() user: any) {
        return this.subscriptionsService.getAccessibleCourses(user.id);
    }
}
