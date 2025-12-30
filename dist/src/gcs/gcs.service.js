"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GcsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GcsService = void 0;
const common_1 = require("@nestjs/common");
const storage_1 = require("@google-cloud/storage");
const config_1 = require("@nestjs/config");
let GcsService = GcsService_1 = class GcsService {
    configService;
    storage;
    bucket;
    logger = new common_1.Logger(GcsService_1.name);
    constructor(configService) {
        this.configService = configService;
        const projectId = this.configService.get('GOOGLE_CLOUD_PROJECT_ID');
        const keyFilename = this.configService.get('GOOGLE_APPLICATION_CREDENTIALS');
        this.bucket = this.configService.get('GOOGLE_CLOUD_BUCKET_NAME') || '';
        this.storage = new storage_1.Storage({
            projectId,
            keyFilename,
        });
        this.logger.log(`GCS initialized with bucket: ${this.bucket}`);
    }
    async uploadFile(file, folder = 'uploads') {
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
                    const publicUrl = `https://storage.googleapis.com/${this.bucket}/${fileName}`;
                    this.logger.log(`File uploaded successfully: ${fileName}`);
                    resolve(fileName);
                });
                blobStream.end(file.buffer);
            });
        }
        catch (error) {
            this.logger.error('Error uploading file:', error);
            throw error;
        }
    }
    async getSignedUrl(fileName) {
        try {
            const expirationHours = parseInt(this.configService.get('GCS_SIGNED_URL_EXPIRATION', '24'));
            const options = {
                version: 'v4',
                action: 'read',
                expires: Date.now() + expirationHours * 60 * 60 * 1000,
            };
            const [url] = await this.storage
                .bucket(this.bucket)
                .file(fileName)
                .getSignedUrl(options);
            return url;
        }
        catch (error) {
            this.logger.error('Error generating signed URL:', error);
            throw error;
        }
    }
    async getSignedUrls(fileNames) {
        const urlMap = new Map();
        await Promise.all(fileNames.map(async (fileName) => {
            try {
                const url = await this.getSignedUrl(fileName);
                urlMap.set(fileName, url);
            }
            catch (error) {
                this.logger.error(`Error getting signed URL for ${fileName}:`, error);
            }
        }));
        return urlMap;
    }
    async deleteFile(fileName) {
        try {
            await this.storage.bucket(this.bucket).file(fileName).delete();
            this.logger.log(`File deleted successfully: ${fileName}`);
        }
        catch (error) {
            this.logger.error('Error deleting file:', error);
            throw error;
        }
    }
    async getVideoStream(fileName, start, end) {
        try {
            const file = this.storage.bucket(this.bucket).file(fileName);
            const [metadata] = await file.getMetadata();
            const streamOptions = {};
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
        }
        catch (error) {
            this.logger.error('Error creating video stream:', error);
            throw error;
        }
    }
    async fileExists(fileName) {
        try {
            const [exists] = await this.storage
                .bucket(this.bucket)
                .file(fileName)
                .exists();
            return exists;
        }
        catch (error) {
            this.logger.error('Error checking file existence:', error);
            return false;
        }
    }
};
exports.GcsService = GcsService;
exports.GcsService = GcsService = GcsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], GcsService);
//# sourceMappingURL=gcs.service.js.map