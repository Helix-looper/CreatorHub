import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface UploadFileOptions {
  folder?: string;
  publicId?: string;
  resourceType?: 'image' | 'video' | 'raw' | 'auto';
}

export interface UploadResult {
  cloudinaryId: string;
  url: string;
  secureUrl: string;
  format: string;
  sizeBytes: number;
  resourceType: string;
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private cloudinary: any = null;

  constructor(private readonly configService: ConfigService) {
    const cloudName = this.configService.get<string>('cloudinary.cloudName');
    const apiKey = this.configService.get<string>('cloudinary.apiKey');
    const apiSecret = this.configService.get<string>('cloudinary.apiSecret');

    if (cloudName && apiKey && apiSecret && !apiKey.startsWith('your-')) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const v2 = require('cloudinary').v2;
      v2.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
      this.cloudinary = v2;
    }
  }

  async uploadBuffer(
    buffer: Buffer,
    options: UploadFileOptions = {},
  ): Promise<UploadResult> {
    if (!this.cloudinary) {
      // Mock result for dev mode without Cloudinary credentials
      this.logger.debug('[Cloudinary DEV MOCK] Uploading file buffer');
      const mockId = `mock_${Date.now()}`;
      return {
        cloudinaryId: mockId,
        url: `http://localhost:3001/uploads/mock_${mockId}.png`,
        secureUrl: `https://localhost:3001/uploads/mock_${mockId}.png`,
        format: 'png',
        sizeBytes: buffer.length,
        resourceType: options.resourceType || 'image',
      };
    }

    return new Promise((resolve, reject) => {
      const uploadStream = this.cloudinary.uploader.upload_stream(
        {
          folder: options.folder || 'creatorhub',
          public_id: options.publicId,
          resource_type: options.resourceType || 'auto',
        },
        (error: any, result: any) => {
          if (error) return reject(error);
          resolve({
            cloudinaryId: result.public_id,
            url: result.url,
            secureUrl: result.secure_url,
            format: result.format,
            sizeBytes: result.bytes,
            resourceType: result.resource_type,
          });
        },
      );
      uploadStream.end(buffer);
    });
  }

  async deleteFile(cloudinaryId: string): Promise<boolean> {
    if (!this.cloudinary) {
      this.logger.debug(`[Cloudinary DEV MOCK] Deleting file: ${cloudinaryId}`);
      return true;
    }

    try {
      const res = await this.cloudinary.uploader.destroy(cloudinaryId);
      return res.result === 'ok';
    } catch (err) {
      this.logger.error(`Failed to delete Cloudinary file ${cloudinaryId}:`, err);
      return false;
    }
  }
}
