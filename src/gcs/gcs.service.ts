import { Injectable, Logger } from '@nestjs/common';
import { Storage } from '@google-cloud/storage';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';

@Injectable()
export class GcsService {
    private storage: Storage;
    private bucket: string;
    private readonly logger = new Logger(GcsService.name);

    constructor(private configService: ConfigService) {
        const projectId = this.configService.get<string>('GOOGLE_CLOUD_PROJECT_ID');
        const keyFilename = this.configService.get<string>(
            'GOOGLE_APPLICATION_CREDENTIALS',
        );
        this.bucket = this.configService.get<string>('GOOGLE_CLOUD_BUCKET_NAME') || '';

        this.storage = new Storage({
            projectId,
            keyFilename,
        });

        this.logger.log(`GCS initialized with bucket: ${this.bucket}`);
    }

    /**
     * Upload a file to Google Cloud Storage
     */
    async uploadFile(
        file: Express.Multer.File,
        folder: string = 'uploads',
    ): Promise<string> {
        try {
            const fileName = `${folder}/${Date.now()}-${file.originalname}`;
            const blob = this.storage.bucket(this.bucket).file(fileName);

            const blobStream = blob.createWriteStream({
                resumable: false,
                metadata: {
                    contentType: file.mimetype,
                },
            });

            return new Promise((resolve, reject) => {
                blobStream.on('error', (err) => {
                    this.logger.error('Upload error:', err);
                    reject(err);
                });

                blobStream.on('finish', async () => {
                    // Make the file public or generate signed URL
                    const publicUrl = `https://storage.googleapis.com/${this.bucket}/${fileName}`;
                    this.logger.log(`File uploaded successfully: ${fileName}`);
                    resolve(fileName); // Return path, not public URL
                });

                blobStream.end(file.buffer);
            });
        } catch (error) {
            this.logger.error('Error uploading file:', error);
            throw error;
        }
    }

    /**
     * Generate a signed URL for secure video streaming
     * This URL expires after the configured time
     */
    async getSignedUrl(fileName: string): Promise<string> {
        try {
            const expirationHours = parseInt(
                this.configService.get<string>('GCS_SIGNED_URL_EXPIRATION', '24'),
            );

            const options = {
                version: 'v4' as const,
                action: 'read' as const,
                expires: Date.now() + expirationHours * 60 * 60 * 1000, // hours to ms
            };

            const [url] = await this.storage
                .bucket(this.bucket)
                .file(fileName)
                .getSignedUrl(options);

            return url;
        } catch (error) {
            this.logger.error('Error generating signed URL:', error);
            throw error;
        }
    }

    /**
     * Get signed URLs for multiple files at once
     */
    async getSignedUrls(fileNames: string[]): Promise<Map<string, string>> {
        const urlMap = new Map<string, string>();

        await Promise.all(
            fileNames.map(async (fileName) => {
                try {
                    const url = await this.getSignedUrl(fileName);
                    urlMap.set(fileName, url);
                } catch (error) {
                    this.logger.error(`Error getting signed URL for ${fileName}:`, error);
                }
            }),
        );

        return urlMap;
    }

    /**
     * Delete a file from GCS
     */
    async deleteFile(fileName: string): Promise<void> {
        try {
            await this.storage.bucket(this.bucket).file(fileName).delete();
            this.logger.log(`File deleted successfully: ${fileName}`);
        } catch (error) {
            this.logger.error('Error deleting file:', error);
            throw error;
        }
    }

    /**
     * Stream video file as blob
     * Useful for range requests and progressive download
     */
    async getVideoStream(fileName: string, start?: number, end?: number) {
        try {
            const file = this.storage.bucket(this.bucket).file(fileName);
            const [metadata] = await file.getMetadata();

            const streamOptions: any = {};
            if (start !== undefined) {
                streamOptions.start = start;
            }
            if (end !== undefined) {
                streamOptions.end = end;
            }

            return {
                stream: file.createReadStream(streamOptions),
                contentType: metadata.contentType,
                contentLength: metadata.size,
            };
        } catch (error) {
            this.logger.error('Error creating video stream:', error);
            throw error;
        }
    }

    /**
     * Check if file exists in GCS
     */
    async fileExists(fileName: string): Promise<boolean> {
        try {
            const [exists] = await this.storage
                .bucket(this.bucket)
                .file(fileName)
                .exists();
            return exists;
        } catch (error) {
            this.logger.error('Error checking file existence:', error);
            return false;
        }
    }
}
