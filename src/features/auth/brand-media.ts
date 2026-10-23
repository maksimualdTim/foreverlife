import { mediaUrl } from '@/lib/site/media-url';

/**
 * Brand photography for the dark panels (perfume bottles on black with gold
 * bokeh — config('website.media.hero')).
 */
export const brandPhoto = {
  srcSet: mediaUrl(
    '/website/media/3ed3248550bbe267.webp 400w, /website/media/a7453303b729c63b.webp 800w',
  ),
  width: 1024,
  height: 1536,
};

/**
 * 1×1 transparent GIF: the <img> fallback inside <picture>, so screens where
 * the photo panel is hidden never download the photo.
 */
export const BLANK_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
