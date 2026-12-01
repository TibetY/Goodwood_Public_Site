// Resized image URLs via Netlify Image CDN.
//
// Photos live in Supabase Storage as full-size originals (often 4–8 MB phone
// shots). Serving those straight into a thumbnail grid is slow and burns
// Supabase egress, so we route them through Netlify's image endpoint, which
// resizes on the fly, negotiates AVIF/WebP with the browser, and caches the
// result at the edge. The Supabase host must be allowed under [images] in
// netlify.toml for this to work.
//
// `netlify dev` serves /.netlify/images locally; plain `vite dev` does not, so
// set VITE_DISABLE_IMAGE_CDN=true when running without Netlify.

const CDN_PATH = '/.netlify/images';

function cdnEnabled(): boolean {
    return import.meta.env.VITE_DISABLE_IMAGE_CDN !== 'true';
}

/** Only rewrite images we know Netlify is allowed to fetch (Supabase Storage). */
function isTransformable(src: string): boolean {
    return /^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/public\//.test(src);
}

export interface ImageOptions {
    /** Target width in CSS pixels × device ratio; the CDN never upscales. */
    width: number;
    /** 1–100. Netlify's default is 75. */
    quality?: number;
}

/** URL for `src` resized to `width`. Returns `src` untouched if it can't be transformed. */
export function imageUrl(src: string, { width, quality }: ImageOptions): string {
    if (!src || !cdnEnabled() || !isTransformable(src)) return src;
    const params = new URLSearchParams({ url: src, w: String(width) });
    if (quality) params.set('q', String(quality));
    return `${CDN_PATH}?${params.toString()}`;
}

/** `srcset` value for `src` at each of `widths`, or undefined when the CDN can't be used. */
export function imageSrcSet(src: string, widths: number[], quality?: number): string | undefined {
    if (!src || !cdnEnabled() || !isTransformable(src)) return undefined;
    return widths.map((w) => `${imageUrl(src, { width: w, quality })} ${w}w`).join(', ');
}
