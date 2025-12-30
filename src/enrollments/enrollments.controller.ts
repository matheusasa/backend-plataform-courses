import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('enrollments')
@UseGuards(JwtAuthGuard)
export class EnrollmentsController {
    constructor(private enrollmentsService: EnrollmentsService) { }

    @Get('my-courses')
    async getMyEnrollments(@CurrentUser() user: any) {
        return this.enrollmentsService.findUserEnrollments(user.userId);
    }

    @Get('course/:courseId')
    @UseGuards(RolesGuard)
    @Roles(Role.ADMIN)
    async getCourseEnrollments(@Param('courseId') courseId: string) {
        return this.enrollmentsService.getCourseEnrollments(courseId);
    }

    // Note: Enrollment is typically created via payment processing
    // This endpoint can be used for manual enrollment or free courses
    @Post('course/:courseId')
    async enroll(@CurrentUser() user: any, @Param('courseId') courseId: string) {
        return this.enrollmentsService.enroll(user.userId, courseId);
    }
}
