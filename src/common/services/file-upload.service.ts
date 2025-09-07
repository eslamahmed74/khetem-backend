import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class FileUploadService {
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    // Try different possible environment variable names
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL') || 
                       this.configService.get<string>('SUPABASE_PROJECT_URL');
    
    const supabaseKey = this.configService.get<string>('SUPABASE_ANON_KEY') || 
                       this.configService.get<string>('SUPABASE_ACCESS_KEY') ||
                       this.configService.get<string>('SUPABASE_SECRET_KEY') ||
                       this.configService.get<string>('SUPABASE_API_KEY');

    if (!supabaseUrl || !supabaseKey) {
      console.warn('Supabase URL and Key not found in environment variables. File upload functionality will be disabled.');
      console.warn('Please ensure you have SUPABASE_URL and SUPABASE_ANON_KEY (or similar) in your .env file');
      
      // Debug: Show available environment variables that start with SUPABASE
      const envVars = Object.keys(process.env).filter(key => key.startsWith('SUPABASE'));
      console.warn('Available Supabase environment variables:', envVars);
      
      return;
    }

    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  private isSupabaseConfigured(): boolean {
    return !!this.supabase;
  }

  async uploadFile(
    file: Express.Multer.File,
    bucket: string,
    folder: string = 'facilities',
  ): Promise<string> {
    if (!this.isSupabaseConfigured()) {
      throw new BadRequestException('Supabase is not configured. Please check your environment variables.');
    }

    try {
      // Generate unique filename
      const fileExtension = file.originalname.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExtension}`;
      const filePath = `${folder}/${fileName}`;

      // Upload file to Supabase Storage
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .upload(filePath, file.buffer, {
          contentType: file.mimetype,
          upsert: false,
        });

      if (error) {
        throw new BadRequestException(`File upload failed: ${error.message}`);
      }

      // Get public URL
      const { data: urlData } = this.supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    } catch (error) {
      throw new BadRequestException(`File upload failed: ${error.message}`);
    }
  }

  async uploadMultipleFiles(
    files: Express.Multer.File[],
    bucket: string,
    folder: string = 'facilities',
  ): Promise<string[]> {
    if (!this.isSupabaseConfigured()) {
      throw new BadRequestException('Supabase is not configured. Please check your environment variables.');
    }

    const uploadPromises = files.map(file => this.uploadFile(file, bucket, folder));
    return Promise.all(uploadPromises);
  }

  async deleteFile(bucket: string, filePath: string): Promise<void> {
    if (!this.isSupabaseConfigured()) {
      throw new BadRequestException('Supabase is not configured. Please check your environment variables.');
    }

    try {
      const { error } = await this.supabase.storage
        .from(bucket)
        .remove([filePath]);

      if (error) {
        throw new BadRequestException(`File deletion failed: ${error.message}`);
      }
    } catch (error) {
      throw new BadRequestException(`File deletion failed: ${error.message}`);
    }
  }

  async deleteFileByUrl(bucket: string, fileUrl: string): Promise<void> {
    if (!this.isSupabaseConfigured()) {
      throw new BadRequestException('Supabase is not configured. Please check your environment variables.');
    }

    try {
      // Extract file path from URL
      const url = new URL(fileUrl);
      const pathParts = url.pathname.split('/');
      const filePath = pathParts.slice(pathParts.indexOf(bucket) + 1).join('/');
      
      await this.deleteFile(bucket, filePath);
    } catch (error) {
      throw new BadRequestException(`File deletion failed: ${error.message}`);
    }
  }

  validateFile(file: Express.Multer.File, allowedTypes: string[], maxSize: number): void {
    // Check file type
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
      );
    }

    // Check file size (in bytes)
    if (file.size > maxSize) {
      throw new BadRequestException(
        `File size too large. Maximum size: ${maxSize / (1024 * 1024)}MB`
      );
    }
  }
}
