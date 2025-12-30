import { Controller, Get, Put, Body, Param, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { UpdateProgressDto } from './dto/progress.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('progress')
@UseGuards(JwtAuthGuard)
export class ProgressController {
    constructor(private progressService: ProgressService) { }

    @Get('my-progress')
    async getUserProgress(@CurrentUser() user: any) {
        return this.progressService.getUserProgress(user.userId);
    }

    @Get('course/:courseId')
    async getCourseProgress(
        @CurrentUser() user: any,
        @Param('courseId') courseId: string,
    ) {
        return this.progressService.getCourseProgress(user.userId, courseId);
    }

    @Put('lesson/:lessonId')
    async updateProgress(
        @CurrentUser() user: any,
        @Param('lessonId') lessonId: string,
        @Body() updateProgressDto: UpdateProgressDto,
    ) {
        return this.progressService.updateProgress(
            user.userId,
            lessonId,
            updateProgressDto,
        );
    }
}
