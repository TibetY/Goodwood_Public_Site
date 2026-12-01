// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { validatePhotoUpload, MAX_PHOTO_BYTES } from './photos';

const valid = { fileName: 'IMG_1234.jpg', fileType: 'image/jpeg', fileSize: 5_000_000, folderPath: '2025_2026/Installation' };

describe('validatePhotoUpload', () => {
    it('accepts a normal photo, including ones over the old ~4.5 MB function limit', () => {
        expect(validatePhotoUpload(valid)).toBeNull();
        expect(validatePhotoUpload({ ...valid, fileSize: MAX_PHOTO_BYTES })).toBeNull();
        expect(validatePhotoUpload({ ...valid, folderPath: '' })).toBeNull();
    });

    it('rejects files over the limit or empty', () => {
        expect(validatePhotoUpload({ ...valid, fileSize: MAX_PHOTO_BYTES + 1 })).toMatch(/10MB/);
        expect(validatePhotoUpload({ ...valid, fileSize: 0 })).toMatch(/10MB/);
    });

    it('rejects non-images and unsupported formats', () => {
        expect(validatePhotoUpload({ ...valid, fileType: 'application/pdf' })).toMatch(/image/);
        expect(validatePhotoUpload({ ...valid, fileName: 'IMG_1234.heic', fileType: 'image/heic' })).toMatch(/Supported formats/);
    });

    it.each(['../escape.jpg', 'a/b.jpg', '.folder-meta.jpg'])('rejects file name %s', (fileName) => {
        expect(validatePhotoUpload({ ...valid, fileName })).toBe('Invalid file name');
    });

    it.each(['../other', '/root', 'a/../b', './x'])('rejects folder path %s', (folderPath) => {
        expect(validatePhotoUpload({ ...valid, folderPath })).toBe('Invalid folder path');
    });

    it('requires name, type and size', () => {
        expect(validatePhotoUpload({ fileName: 'a.jpg' })).toMatch(/Missing/);
    });
});
