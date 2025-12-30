import { ConfigService } from '@nestjs/config';
export declare class GcsService {
    private configService;
    private storage;
    private bucket;
    private readonly logger;
    constructor(configService: ConfigService);
    uploadFile(file: Express.Multer.File, folder?: string): Promise<string>;
    getSignedUrl(fileName: string): Promise<string>;
    getSignedUrls(fileNames: string[]): Promise<Map<string, string>>;
    deleteFile(fileName: string): Promise<void>;
    getVideoStream(fileName: string, start?: number, end?: number): Promise<{
        stream: import("stream").Readable;
        contentType: string | undefined;
        contentLength: string | number | undefined;
    }>;
    fileExists(fileName: string): Promise<boolean>;
}
