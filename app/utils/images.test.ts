import { describe, it, expect, vi, afterEach } from 'vitest';
import { imageUrl, imageSrcSet } from './images';

const SUPA = 'https://abcxyz.supabase.co/storage/v1/object/public/photos/2025_2026/Installation/IMG%201.jpg';

afterEach(() => vi.unstubAllEnvs());

describe('imageUrl', () => {
    it('routes Supabase public images through the Netlify image CDN', () => {
        const url = imageUrl(SUPA, { width: 600, quality: 80 });
        expect(url.startsWith('/.netlify/images?')).toBe(true);
        const params = new URLSearchParams(url.split('?')[1]);
        expect(params.get('url')).toBe(SUPA);
        expect(params.get('w')).toBe('600');
        expect(params.get('q')).toBe('80');
    });

    it('leaves other images alone', () => {
        expect(imageUrl('/images/goodwood/Lodge_Front.jpg', { width: 600 })).toBe('/images/goodwood/Lodge_Front.jpg');
        expect(imageUrl('https://example.com/a.jpg', { width: 600 })).toBe('https://example.com/a.jpg');
        expect(imageUrl('', { width: 600 })).toBe('');
    });

    it('can be switched off for plain vite dev', () => {
        vi.stubEnv('VITE_DISABLE_IMAGE_CDN', 'true');
        expect(imageUrl(SUPA, { width: 600 })).toBe(SUPA);
        expect(imageSrcSet(SUPA, [400])).toBeUndefined();
    });
});

describe('imageSrcSet', () => {
    it('lists one candidate per width', () => {
        const set = imageSrcSet(SUPA, [400, 800])!;
        expect(set.split(', ')).toHaveLength(2);
        expect(set).toMatch(/w=400 400w, .*w=800 800w$/);
    });

    it('is undefined for images the CDN cannot fetch', () => {
        expect(imageSrcSet('/local.png', [400])).toBeUndefined();
    });
});
