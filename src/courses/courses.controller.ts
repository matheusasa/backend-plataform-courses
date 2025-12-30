import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('courses')
export class CoursesController {
    constructor(private coursesService: CoursesService) { }

    @Get()
    @UseGuards(JwtAuthGuard)
    async findAll(@CurrentUser() user: any) {
        const includeUnpublished = user?.role === Role.ADMIN;
        console.log('[CoursesController] findAll - user role:', user?.role, 'includeUnpublished:', includeUnpublished);
        return this.coursesService.findAll(includeUnpublished);
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.coursesService.findOne(id);
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    async create(
        @CurrentUser() user: any,
        @Body() createCourseDto: CreateCourseDto,
    ) {
        return this.coursesService.create(user.userId, createCourseDto);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    async update(
        @Param('id') id: string,
        @CurrentUser() user: any,
        @Body() updateCourseDto: UpdateCourseDto,
    ) {
        return this.coursesService.update(id, user.userId, updateCourseDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    async delete(@Param('id') id: string, @CurrentUser() user: any) {
        return this.coursesService.delete(id, user.userId);
    }
}
