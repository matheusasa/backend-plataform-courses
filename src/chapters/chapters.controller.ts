import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ChaptersService } from './chapters.service';
import { CreateChapterDto, UpdateChapterDto } from './dto/chapter.dto';

@Controller('courses/:courseId/chapters')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChaptersController {
    constructor(private readonly chaptersService: ChaptersService) {}

    // Create a new chapter (admin/instructor only)
    @Post()
    @Roles('ADMIN')
    async create(
        @Param('courseId') courseId: string,
        @Body() createChapterDto: CreateChapterDto,
        @Req() req: any,
    ) {
        return this.chaptersService.create(courseId, createChapterDto, req.user.userId);
    }

    // Get all chapters for a course (any authenticated user)
    @Get()
    async findAll(@Param('courseId') courseId: string) {
        return this.chaptersService.findByCourse(courseId);
    }

    // Reorder chapters (admin/instructor only)
    @Put('reorder')
    @Roles('ADMIN')
    async reorder(
        @Param('courseId') courseId: string,
        @Body() body: { chapters: { id: string; order: number }[] },
        @Req() req: any,
    ) {
        return this.chaptersService.reorder(courseId, body.chapters, req.user.userId);
    }
}

@Controller('chapters')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChapterController {
    constructor(private readonly chaptersService: ChaptersService) {}

    // Get a single chapter
    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.chaptersService.findOne(id);
    }

    // Update a chapter (admin/instructor only)
    @Put(':id')
    @Roles('ADMIN')
    async update(
        @Param('id') id: string,
        @Body() updateChapterDto: UpdateChapterDto,
        @Req() req: any,
    ) {
        return this.chaptersService.update(id, updateChapterDto, req.user.userId);
    }

    // Delete a chapter (admin/instructor only)
    @Delete(':id')
    @Roles('ADMIN')
    async remove(@Param('id') id: string, @Req() req: any) {
        return this.chaptersService.remove(id, req.user.userId);
    }
}
