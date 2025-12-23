import { UploadService } from '@/config/services/uploadService';
import { FileWithPreview } from '@/features/user/session/components/FileUploadModal';
import { useState, useCallback } from 'react';

interface UseFileUploadReturn {
  uploading: boolean;
  progress: number;
  errors: string[];
  uploadFiles: (files: FileWithPreview[]) => Promise<FileWithPreview[]>;
  reset: () => void;
}

export const useFileUpload = (): UseFileUploadReturn => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  const uploadFiles = useCallback(async (files: FileWithPreview[]): Promise<FileWithPreview[]> => {
    setUploading(true);
    setProgress(0);
    setErrors([]);

    try {
      const filesToUpload = files.filter((f) => f.file && !f.url);

      if (filesToUpload.length === 0) {
        setProgress(100);
        return files;
      }

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const fileObjects = filesToUpload.map((f) => f.file!);
      const uploadResults = await UploadService.uploadMultipleFiles(fileObjects);

      clearInterval(progressInterval);
      setProgress(100);

      // Map API response to FileWithPreview format
      const uploadedFiles: FileWithPreview[] = filesToUpload.map((fileItem, index) => {
        const uploadResult = uploadResults[index];

        return {
          ...fileItem,
          url: uploadResult.data.url,
          preview: uploadResult.data.url, // Use the uploaded URL for preview
          name: uploadResult.data.originalName,
          size: uploadResult.data.size,
          type: (uploadResult.data.type as 'image' | 'video' | 'file') || fileItem.type,
          uploadStatus: 'success' as const,
        };
      });

      // Combine with URL-based files
      const urlFiles = files.filter((f) => f.url);
      return [...urlFiles, ...uploadedFiles];
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      setErrors((prev) => [...prev, errorMessage]);
      throw error;
    } finally {
      setUploading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setUploading(false);
    setProgress(0);
    setErrors([]);
  }, []);

  return {
    uploading,
    progress,
    errors,
    uploadFiles,
    reset,
  };
};
