'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useFormik } from 'formik';
import {
  X,
  Upload,
  Image as ImageIcon,
  Video,
  Volume2,
  File,
  Trash2,
  Eye,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFileUpload } from '@/hooks/useFileUpload';
import * as Yup from 'yup';
import {
  MAX_IMAGE_SIZE_MB,
  MAX_VIDEO_SIZE_MB,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
  MAX_FILES_PER_UPLOAD,
  FILE_TYPE_LABELS,
  isAllowedImageType,
  isAllowedVideoType,
  isAllowedFileType,
  getMaxFileSizeMB,
  getMaxFileSizeBytes,
} from '@/constants/fileUpload';

export interface FileWithPreview {
  file?: File;
  preview: string;
  type: 'image' | 'video' | 'audio' | 'file';
  id: string;
  url?: string;
  name: string;
  size?: number;
  duration?: number; // For audio/video
  uploadStatus?: 'pending' | 'uploading' | 'success' | 'error';
}

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: FileWithPreview[]) => void;
  maxSize?: number;
  maxFiles?: number;
  title?: string;
  mode?: 'image' | 'video' | 'audio' | 'both';
}

interface FormValues {
  files: FileWithPreview[];
}

export const FileUploadModal = ({
  isOpen,
  onClose,
  onUpload,
  // maxSize,
  maxFiles = MAX_FILES_PER_UPLOAD,
  title,
  mode = 'both',
}: FileUploadModalProps) => {
  const t = useTranslations();
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { uploading, progress, errors: uploadErrors, uploadFiles, reset } = useFileUpload();

  const getMaxSizeForMode = (): string => {
    if (mode === 'image') return `${MAX_IMAGE_SIZE_MB}MB`;
    if (mode === 'video') return `${MAX_VIDEO_SIZE_MB}MB`;
    if (mode === 'audio') return '25MB';
    return `${MAX_IMAGE_SIZE_MB}MB (images) / ${MAX_VIDEO_SIZE_MB}MB (videos)`;
  };

  const getAcceptedTypesString = (): string => {
    if (mode === 'image') return 'image/*';
    if (mode === 'video') return 'video/*';
    if (mode === 'audio') return 'audio/*,.wav,.aiff,.flac,.mp3,.aac,.m4a';
    return 'image/*,video/*';
  };

  const getAcceptedTypesDisplay = (): string => {
    if (mode === 'image') return FILE_TYPE_LABELS.images;
    if (mode === 'video') return FILE_TYPE_LABELS.videos;
    if (mode === 'audio') return 'WAV, AIFF, FLAC, MP3, AAC, M4A';
    return FILE_TYPE_LABELS.all;
  };

  const validationSchema = Yup.object({
    files: Yup.array()
      .max(maxFiles, t('fileUpload.maxFilesReached', { maxFiles }))
      .test('total-size', t('fileUpload.totalSizeExceeded'), (files) => {
        if (!files) return true;
        const totalSize = files.reduce((sum, file) => sum + (file.size || 0), 0);
        const maxTotalSize = 25 * 1024 * 1024 * maxFiles; // Use 25MB as base for total calculation
        return totalSize <= maxTotalSize;
      }),
  });

  const formik = useFormik<FormValues>({
    initialValues: {
      files: [],
    },
    validationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      if (values.files.length === 0) return;

      try {
        // Update files with uploading status
        formik.setFieldValue(
          'files',
          values.files.map((file) =>
            file.file ? { ...file, uploadStatus: 'uploading' as const } : file
          )
        );

        // Upload files to the server
        const uploadedFiles = await uploadFiles(values.files);

        // Pass uploaded files to parent component
        onUpload(uploadedFiles);

        // Clean up object URLs for local files
        values.files.forEach((file) => {
          if (file.preview && file.file && !file.url) {
            URL.revokeObjectURL(file.preview);
          }
        });

        formik.resetForm();
        onClose();
      } catch (err) {
        formik.setFieldValue(
          'files',
          values.files.map((file) =>
            file.file ? { ...file, uploadStatus: 'error' as const } : file
          )
        );
        formik.setStatus(err instanceof Error ? err.message : t('fileUpload.uploadFailed'));
      }
    },
  });

  const { values, errors, setFieldValue, setStatus, resetForm, handleSubmit } = formik;

  useEffect(() => {
    if (!isOpen) {
      resetForm();
      reset();
      setStatus(null);
    }
  }, [isOpen, resetForm, reset]);

  const modalTitle =
    title ||
    (mode === 'image'
      ? t('fileUpload.uploadImage')
      : mode === 'video'
        ? t('fileUpload.uploadVideo')
        : t('fileUpload.title'));

  const getFileType = (file: File): 'image' | 'video' | 'audio' | 'file' => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'audio';
    // Check file extension for audio files
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext && ['wav', 'aiff', 'flac', 'mp3', 'aac', 'm4a'].includes(ext)) return 'audio';
    return 'file';
  };

  const createFilePreview = async (file: File): Promise<FileWithPreview> => {
    const type = getFileType(file);
    let preview = '';
    let duration: number | undefined;

    if (type === 'image' || type === 'video' || type === 'audio') {
      preview = URL.createObjectURL(file);

      // Get duration for audio/video files
      if (type === 'audio' || type === 'video') {
        try {
          const audio = new Audio(preview);
          duration = await new Promise((resolve) => {
            audio.addEventListener('loadedmetadata', () => {
              resolve(audio.duration);
            });
            audio.addEventListener('error', () => {
              resolve(undefined);
            });
          });
        } catch (err) {
          console.error('Failed to get audio duration:', err);
        }
      }
    }

    return {
      file,
      preview,
      type,
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size,
      duration,
      uploadStatus: 'pending',
    };
  };

  const validateFile = (file: File): string | null => {
    // Check MIME type first (matches backend validation)
    if (mode === 'image') {
      if (!isAllowedImageType(file.type)) {
        return `${t('fileUpload.onlyImagesAllowed')}: ${FILE_TYPE_LABELS.images}`;
      }
      // Check image size (10MB max)
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return `${t('fileUpload.fileExceedsSize')}: ${file.name} (${formatFileSize(file.size)} > ${MAX_IMAGE_SIZE_MB}MB)`;
      }
    } else if (mode === 'video') {
      if (!isAllowedVideoType(file.type)) {
        return `${t('fileUpload.onlyVideosAllowed')}: ${FILE_TYPE_LABELS.videos}`;
      }
      // Check video size (25MB max)
      if (file.size > MAX_VIDEO_SIZE_BYTES) {
        return `${t('fileUpload.fileExceedsSize')}: ${file.name} (${formatFileSize(file.size)} > ${MAX_VIDEO_SIZE_MB}MB)`;
      }
    } else if (mode === 'audio') {
      // Check if file is audio
      const fileType = getFileType(file);
      if (fileType !== 'audio') {
        return `Only audio files allowed: ${getAcceptedTypesDisplay()}`;
      }
      // Check audio size (25MB max)
      const MAX_AUDIO_SIZE = 25 * 1024 * 1024; // 25MB in bytes
      if (file.size > MAX_AUDIO_SIZE) {
        return `${t('fileUpload.fileExceedsSize')}: ${file.name} (${formatFileSize(file.size)} > 25MB)`;
      }
    } else {
      // mode === 'both'
      if (!isAllowedFileType(file.type)) {
        return `${t('fileUpload.fileTypeNotSupported')}: ${file.type}. ${t('fileUpload.allowedTypes')}: ${FILE_TYPE_LABELS.all}`;
      }
      // Check file size based on type
      const maxSize = getMaxFileSizeBytes(file.type);
      const maxSizeMB = getMaxFileSizeMB(file.type);
      if (file.size > maxSize) {
        return `${t('fileUpload.fileExceedsSize')}: ${file.name} (${formatFileSize(file.size)} > ${maxSizeMB}MB)`;
      }
    }

    return null;
  };

  const handleFiles = async (newFiles: FileList) => {
    setStatus(null);
    const fileArray = Array.from(newFiles);

    if (values.files.length + fileArray.length > maxFiles) {
      setFieldError('files', `${t('fileUpload.maxFilesReached')}: ${maxFiles}`);
      return;
    }

    const validFiles: File[] = [];
    const validationErrors: string[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        validationErrors.push(error);
      } else {
        validFiles.push(file);
      }
    }

    if (validationErrors.length > 0) {
      setStatus(validationErrors.join(', '));
    }

    if (validFiles.length > 0) {
      try {
        const newFilesWithPreview = await Promise.all(validFiles.map(createFilePreview));
        await setFieldValue('files', [...values.files, ...newFilesWithPreview]);
      } catch (_err) {
        setStatus(t('fileUpload.failedToProcess'));
      }
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);

      const droppedFiles = e.dataTransfer.files;
      if (droppedFiles.length > 0) {
        handleFiles(droppedFiles);
      }
    },
    [values.files]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
      e.target.value = '';
    }
  };

  const removeFile = async (fileId: string) => {
    const fileToRemove = values.files.find((f) => f.id === fileId);
    if (fileToRemove?.preview && fileToRemove.file) {
      URL.revokeObjectURL(fileToRemove.preview);
    }

    await setFieldValue(
      'files',
      values.files.filter((f) => f.id !== fileId)
    );
  };

  const setFieldError = (field: string, message: string) => {
    formik.setErrors({ ...formik.errors, [field]: message });
  };

  const formatFileSize = (bytes: number): string => {
    if (!bytes) return 'N/A';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: 'image' | 'video' | 'audio' | 'file') => {
    switch (type) {
      case 'image':
        return <ImageIcon size={20} />;
      case 'video':
        return <Video size={20} />;
      case 'audio':
        return <Volume2 size={20} />;
      default:
        return <File size={20} />;
    }
  };

  const getUploadStatusIcon = (status?: 'pending' | 'uploading' | 'success' | 'error') => {
    switch (status) {
      case 'uploading':
        return (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        );
      case 'success':
        return <CheckCircle size={16} className="text-green-500" />;
      case 'error':
        return <AlertCircle size={16} className="text-red-500" />;
      default:
        return null;
    }
  };

  const getUploadStatusText = (status?: 'pending' | 'uploading' | 'success' | 'error') => {
    switch (status) {
      case 'uploading':
        return t('fileUpload.statusUploading');
      case 'success':
        return t('fileUpload.statusSuccess');
      case 'error':
        return t('fileUpload.statusError');
      default:
        return t('fileUpload.statusPending');
    }
  };

  const allErrors = [
    ...(formik.status ? [formik.status] : []),
    ...(errors.files ? [errors.files] : []),
    ...uploadErrors,
  ].filter(Boolean);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative mx-4 max-h-[90vh] w-full max-w-2xl overflow-hidden overflow-y-auto rounded-lg bg-white shadow-xl dark:bg-gray-800">
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="flex items-center justify-between border-b p-6 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{modalTitle}</h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              disabled={uploading}
            >
              <X size={24} />
            </button>
          </div>

          {/* Upload Area */}
          <div className="p-6">
            <div
              className={`relative rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
                isDragOver
                  ? 'border-teal-400 bg-teal-50 dark:border-teal-500 dark:bg-teal-900/20'
                  : 'border-gray-300 hover:border-gray-400 dark:border-gray-600 dark:hover:border-gray-500'
              } ${uploading ? 'cursor-not-allowed opacity-50' : ''}`}
              onDrop={uploading ? undefined : handleDrop}
              onDragOver={uploading ? undefined : handleDragOver}
              onDragLeave={uploading ? undefined : handleDragLeave}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={getAcceptedTypesString()}
                onChange={handleFileInput}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                disabled={uploading}
              />

              <div className="space-y-4">
                <Upload size={48} className="mx-auto text-gray-400" />
                <div>
                  <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    {uploading ? t('fileUpload.uploadInProgress') : t('fileUpload.dragAndDrop')}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {t('fileUpload.orClickBrowse')}
                  </p>
                </div>
                <div className="text-xs text-gray-400 dark:text-gray-500">
                  <p>
                    {t('fileUpload.supported')}: {getAcceptedTypesDisplay()}
                  </p>
                  <p>
                    {t('fileUpload.maxSize')}: {getMaxSizeForMode()} {t('fileUpload.perFile')} •{' '}
                    {t('fileUpload.maxFiles')}: {maxFiles}
                  </p>
                  {mode === 'both' && (
                    <p className="mt-1 text-teal-600 dark:text-teal-400">
                      {t('fileUpload.sizeLimits')}: 10MB {t('fileUpload.forImages')}, 25MB{' '}
                      {t('fileUpload.forVideos')}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            {uploading && (
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>{t('fileUpload.uploading')}</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-2 rounded-full bg-teal-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error Messages */}
            {allErrors.length > 0 && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
                {allErrors.map((error, index) => (
                  <p key={index} className="text-sm text-red-600 dark:text-red-400">
                    {error}
                  </p>
                ))}
              </div>
            )}

            {/* File List */}
            {values.files.length > 0 && (
              <div className="mt-6 max-h-60 overflow-y-auto">
                <h3 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                  {t('fileUpload.filesToUpload')} ({values.files.length}/{maxFiles})
                </h3>
                <div className="space-y-3">
                  {values.files.map((fileItem) => (
                    <FilePreview
                      key={fileItem.id}
                      fileItem={fileItem}
                      onRemove={uploading ? undefined : () => removeFile(fileItem.id)}
                      formatFileSize={formatFileSize}
                      getFileIcon={getFileIcon}
                      getUploadStatusIcon={getUploadStatusIcon}
                      getUploadStatusText={getUploadStatusText}
                      uploading={uploading}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t px-6 py-4 dark:border-gray-700">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {values.files.length > 0 && `${values.files.length} ${t('fileUpload.filesSelected')}`}
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={uploading}
                className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                {t('fileUpload.cancel')}
              </button>
              <button
                type="submit"
                disabled={values.files.length === 0 || uploading}
                className="flex items-center gap-2 rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-700"
              >
                {uploading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    {t('fileUpload.uploading')} ({values.files.filter((f) => f.file).length})
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    {t('fileUpload.upload')} {values.files.length > 0 && `(${values.files.length})`}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// FilePreview component remains the same
// FilePreview component with fix
interface FilePreviewProps {
  fileItem: FileWithPreview;
  onRemove?: () => void;
  formatFileSize: (bytes: number) => string;
  getFileIcon: (type: 'image' | 'video' | 'audio' | 'file') => React.ReactNode;
  getUploadStatusIcon: (status?: 'pending' | 'uploading' | 'success' | 'error') => React.ReactNode;
  getUploadStatusText: (status?: 'pending' | 'uploading' | 'success' | 'error') => string;
  uploading: boolean;
}

const FilePreview = ({
  fileItem,
  onRemove,
  formatFileSize,
  getFileIcon,
  getUploadStatusIcon,
  getUploadStatusText,
  uploading,
}: FilePreviewProps) => {
  const [showPreview, setShowPreview] = useState(false);
  const t = useTranslations();

  // Prevent form submission when clicking preview
  const handlePreviewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowPreview(true);
  };

  // Prevent form submission when clicking remove
  const handleRemoveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onRemove) {
      onRemove();
    }
  };

  return (
    <>
      <div
        className={`flex items-center gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/50 ${uploading ? 'opacity-75' : ''}`}
      >
        {/* Preview Thumbnail */}
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-600">
          {fileItem.type === 'image' && fileItem.preview ? (
            <img
              src={fileItem.preview}
              alt={fileItem.name}
              className="h-full w-full object-cover"
            />
          ) : fileItem.type === 'video' && fileItem.preview ? (
            <video src={fileItem.preview} className="h-full w-full object-cover" />
          ) : fileItem.type === 'audio' ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-400 to-blue-500">
              {getFileIcon(fileItem.type)}
            </div>
          ) : (
            <div className="text-gray-400">{getFileIcon(fileItem.type)}</div>
          )}
        </div>

        {/* File Info */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
              {fileItem.name}
            </p>
            {getUploadStatusIcon(fileItem.uploadStatus)}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {fileItem.size ? `${formatFileSize(fileItem.size)} • ` : ''}
            {fileItem.duration
              ? `${Math.floor(fileItem.duration / 60)}:${Math.floor(fileItem.duration % 60)
                  .toString()
                  .padStart(2, '0')} • `
              : ''}
            {fileItem.file?.type || fileItem.type}
          </p>
          {fileItem.uploadStatus && (
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              {getUploadStatusText(fileItem.uploadStatus)}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {(fileItem.type === 'image' || fileItem.type === 'video' || fileItem.type === 'audio') &&
            fileItem.uploadStatus !== 'uploading' && (
              <button
                type="button" // Add this to prevent form submission
                onClick={handlePreviewClick} // Use the new handler
                disabled={uploading}
                className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 dark:hover:text-gray-300"
                title={t('fileUpload.preview')}
              >
                <Eye size={16} />
              </button>
            )}
          <button
            type="button" // Add this to prevent form submission
            onClick={handleRemoveClick} // Use the new handler
            disabled={!onRemove || uploading || fileItem.uploadStatus === 'uploading'}
            className="p-1 text-red-400 hover:text-red-600 disabled:opacity-50"
            title={t('fileUpload.remove')}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="relative mx-4 max-h-[90vh] max-w-4xl">
            <button
              type="button" // Add this for consistency
              onClick={() => setShowPreview(false)}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
            >
              <X size={24} />
            </button>
            {fileItem.type === 'image' ? (
              <img
                src={fileItem.preview}
                alt={fileItem.name}
                className="max-h-full max-w-full rounded-lg"
              />
            ) : fileItem.type === 'video' ? (
              <video
                src={fileItem.preview}
                controls
                autoPlay
                className="max-h-full max-w-full rounded-lg"
              />
            ) : fileItem.type === 'audio' ? (
              <div
                className="rounded-lg bg-white p-8 dark:bg-gray-800"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-blue-500">
                    <Volume2 size={32} className="text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{fileItem.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {fileItem.duration
                        ? `Duration: ${Math.floor(fileItem.duration / 60)}:${Math.floor(
                            fileItem.duration % 60
                          )
                            .toString()
                            .padStart(2, '0')}`
                        : 'Audio file'}
                      {fileItem.size && ` • ${formatFileSize(fileItem.size)}`}
                    </p>
                  </div>
                </div>
                <audio
                  src={fileItem.preview}
                  controls
                  className="w-full"
                  style={{ minWidth: '400px' }}
                />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
};
