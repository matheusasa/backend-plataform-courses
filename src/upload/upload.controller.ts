import {
    Controller,
    Post,
    UploadedFile,
    UseInterceptors,
    UseGuards,
    BadRequestException,
    Get,
    Param,
    Res,
    Req,
    HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GcsService } from '../gcs/gcs.service';
import type { Response, Request } from 'express';

@Controller('upload')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UploadController {
    constructor(private readonly gcsService: GcsService) { }

    @Post('video')
    @Roles('ADMIN')
    @UseInterceptors(
        FileInterceptor('file', {
            limits: {
                fileSize: 500 * 1024 * 1024, // 500MB
            },
            fileFilter: (req, file, cb) => {
                if (!file.mimetype.startsWith('video/')) {
                    return cb(
                        new BadRequestException('Only video files are allowed'),
                        false,
                    );
                }
                cb(null, true);
            },
        }),
    )
    async uploadVideo(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        const fileName = await this.gcsService.uploadFile(file, 'videos');

        // Return the GCS path, not a signed URL
        // Signed URLs will be generated on-demand when accessing videos
        return {
            fileName,
            message: 'Video uploaded successfully',
        };
    }

    @Post('image')
    @Roles('ADMIN')
    @UseInterceptors(
        FileInterceptor('file', {
            limits: {
                fileSize: 10 * 1024 * 1024, // 10MB
            },
            fileFilter: (req, file, cb) => {
                if (!file.mimetype.startsWith('image/')) {
                    return cb(
                        new BadRequestException('Only image files are allowed'),
                        false,
                    );
                }
                cb(null, true);
            },
        }),
    )
    async uploadImage(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        const fileName = await this.gcsService.uploadFile(file, 'images');

        // For images, we can generate a signed URL immediately
        const url = await this.gcsService.getSignedUrl(fileName);

        return {
            fileName,
            url,
            message: 'Image uploaded successfully',
        };
    }

    /**
     * Stream video with range support for HTML5 video player
     * This endpoint handles byte-range requests for progressive loading
     */
    @Get('stream/:fileName(*)')
    async streamVideo(
        @Param('fileName') fileName: string,
        @Req() req: Request,
        @Res() res: Response,
    ) {
        try {
            const { stream, contentType, contentLength } =
                await this.gcsService.getVideoStream(fileName);

            // Handle range requests for video seeking
            const range = req.headers.range;

            if (range) {
                const parts = range.replace(/bytes=/, '').split('-');
                const start = parseInt(parts[0], 10);
                const end = parts[1] ? parseInt(parts[1], 10) : (contentLength as number) - 1;
                const chunksize = end - start + 1;

                res.status(HttpStatus.PARTIAL_CONTENT);
                res.set({
                    'Content-Range': `bytes ${start}-${end}/${contentLength}`,
                    'Accept-Ranges': 'bytes',
                    'Content-Length': chunksize,
                    'Content-Type': contentType,
                });

                // GCS createReadStream with range
                const file = stream;
                file.pipe(res);
            } else {
                res.status(HttpStatus.OK);
                res.set({
                    'Content-Length': contentLength,
                    'Content-Type': contentType,
                    'Accept-Ranges': 'bytes',
                });

                stream.pipe(res);
            }
        } catch (error) {
            res.status(HttpStatus.NOT_FOUND).json({
                statusCode: HttpStatus.NOT_FOUND,
                message: 'Video not found',
            });
        }
    }
}
