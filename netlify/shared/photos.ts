// Validation for photo uploads (see netlify/functions/create-photo-upload-url.ts).
// Kept out of netlify/functions/ so it can be unit-tested without being
// deployed as a function of its own.

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB — keep in sync with managePhotos.tsx
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|gif|webp)$/i;

export interface PhotoUploadRequest {
  fileName?: string;
  folderPath?: string;
  fileType?: string;
  fileSize?: number;
}

/** Returns an error message, or null when the request is acceptable. */
export function validatePhotoUpload(body: PhotoUploadRequest): string | null {
  const { fileName, folderPath = '', fileType, fileSize } = body;

  if (!fileName || !fileType || typeof fileSize !== 'number') {
    return 'Missing required fields: fileName, fileType, fileSize';
  }
  if (!fileType.startsWith('image/')) return 'File must be an image';
  // HEIC is converted to JPEG in the browser before upload, so it never arrives here.
  if (!ALLOWED_EXTENSIONS.test(fileName)) return 'Supported formats: JPG, PNG, GIF, WebP';
  if (fileSize <= 0 || fileSize > MAX_PHOTO_BYTES) return 'File size exceeds 10MB limit';
  if (fileName.includes('/') || fileName.includes('\\') || fileName.startsWith('.')) {
    return 'Invalid file name';
  }
  if (typeof folderPath !== 'string' || folderPath.startsWith('/') ||
      folderPath.split('/').some((seg) => seg === '..' || seg === '.')) {
    return 'Invalid folder path';
  }
  return null;
}
