import { GcsService } from '../gcs/gcs.service';
import type { Response, Request } from 'express';
export declare class UploadController {
    private readonly gcsService;
    constructor(gcsService: GcsService);
    uploadVideo(file: Express.Multer.File): Promise<{
        fileName: string;
        message: string;
    }>;
    uploadImage(file: Express.Multer.File): Promise<{
        fileName: string;
        url: string;
        message: string;
    }>;
    streamVideo(fileName: string, req: Request, res: Response): Promise<void>;
}
