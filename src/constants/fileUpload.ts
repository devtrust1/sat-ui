// File upload constants - Must match backend validation (SAT_backend/src/middleware/upload.middleware.ts)

/**
 * Allowed image MIME types
 * Backend: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
 */
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
] as const;

/**
 * Allowed video MIME types
 * Backend: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']
 */
export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime', // .mov files
] as const;

/**
 * All allowed file types (images + videos)
 */
export const ALLOWED_FILE_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES] as const;

/**
 * Maximum file size in MB for images
 * Backend: 10MB for images
 */
export const MAX_IMAGE_SIZE_MB = 10;

/**
 * Maximum file size in MB for videos
 * Backend: 25MB for videos
 */
export const MAX_VIDEO_SIZE_MB = 25;

/**
 * Maximum file size in bytes for images
 */
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024; // 10,485,760 bytes

/**
 * Maximum file size in bytes for videos
 */
export const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024; // 26,214,400 bytes

/**
 * Maximum number of files per upload
 * Backend: 5 files
 */
export const MAX_FILES_PER_UPLOAD = 5;

/**
 * File type labels for user display
 */
export const FILE_TYPE_LABELS = {
  images: 'JPEG, PNG, GIF, WebP (max 10MB)',
  videos: 'MP4, WebM, OGG, MOV (max 25MB)',
  all: 'Images: JPEG, PNG, GIF, WebP (10MB) | Videos: MP4, WebM, OGG, MOV (25MB)',
} as const;

/**
 * Check if a MIME type is an allowed image type
 */
export const isAllowedImageType = (mimeType: string): boolean => {
  return ALLOWED_IMAGE_TYPES.includes(mimeType as any);
};

/**
 * Check if a MIME type is an allowed video type
 */
export const isAllowedVideoType = (mimeType: string): boolean => {
  return ALLOWED_VIDEO_TYPES.includes(mimeType as any);
};

/**
 * Check if a MIME type is allowed (image or video)
 */
export const isAllowedFileType = (mimeType: string): boolean => {
  return isAllowedImageType(mimeType) || isAllowedVideoType(mimeType);
};

/**
 * Get max file size in MB based on file type
 */
export const getMaxFileSizeMB = (mimeType: string): number => {
  if (isAllowedImageType(mimeType)) {
    return MAX_IMAGE_SIZE_MB;
  }
  if (isAllowedVideoType(mimeType)) {
    return MAX_VIDEO_SIZE_MB;
  }
  return MAX_IMAGE_SIZE_MB; // Default to image size
};

/**
 * Get max file size in bytes based on file type
 */
export const getMaxFileSizeBytes = (mimeType: string): number => {
  if (isAllowedImageType(mimeType)) {
    return MAX_IMAGE_SIZE_BYTES;
  }
  if (isAllowedVideoType(mimeType)) {
    return MAX_VIDEO_SIZE_BYTES;
  }
  return MAX_IMAGE_SIZE_BYTES; // Default to image size
};

/**
 * Get file extension from MIME type
 */
export const getExtensionFromMimeType = (mimeType: string): string => {
  const mimeToExt: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'video/ogg': '.ogg',
    'video/quicktime': '.mov',
  };
  return mimeToExt[mimeType] || '';
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};
