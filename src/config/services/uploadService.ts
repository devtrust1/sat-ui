import apiClient from '../api.config';

export interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    filename: string;
    originalName: string;
    mimetype: string;
    size: number;
    url: string;
    type: string;
  };
}

export class UploadService {
  private static readonly UPLOAD_ROUTE = '/upload/single';
  private static readonly MAX_RETRIES = 3;
  private static readonly TIMEOUT = 30000;

  static async uploadFile(file: File, retries = this.MAX_RETRIES): Promise<UploadResponse> {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.TIMEOUT);

      const { data } = await apiClient.post(this.UPLOAD_ROUTE, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      return data;
    } catch (error: any) {
      if (retries > 0 && error.name !== 'AbortError') {
        console.warn(`Upload failed, retrying... (${retries} attempts left)`);
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * (this.MAX_RETRIES - retries + 1))
        );
        return this.uploadFile(file, retries - 1);
      }
      throw error;
    }
  }

  static async uploadMultipleFiles(files: File[]): Promise<UploadResponse[]> {
    const BATCH_SIZE = 3;
    const results: UploadResponse[] = [];

    for (let i = 0; i < files.length; i += BATCH_SIZE) {
      const batch = files.slice(i, i + BATCH_SIZE);
      const batchPromises = batch.map((file) => this.uploadFile(file));
      const batchResults = await Promise.allSettled(batchPromises);

      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          console.error(`Failed to upload file: ${batch[index].name}`, result.reason);
        }
      });
    }

    return results;
  }
}
