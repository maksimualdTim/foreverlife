import type { SeoData } from '@/components/seo';

/** Responsive image from config/website.php (srcset already generated). */
export type Media = {
  src: string;
  srcset?: string;
  width?: number;
  height?: number;
};

export type VideoMedia = {
  src: string;
  poster: string;
  video: true;
};

export type GalleryItem = Media | VideoMedia;

export function isVideo(item: GalleryItem): item is VideoMedia {
  return 'video' in item && item.video === true;
}

export type Crumb = { label: string; url: string };

export type RegionOffer = { price: string; pv: number; stock: number };

export type SiteProduct = {
  slug: string;
  url: string;
  name: string;
  subtitle: string;
  category: string;
  image: Media | null;
  offers: Partial<Record<'UZ' | 'KZ', RegionOffer>>;
};

export type SiteArticle = {
  slug: string;
  url: string;
  title: string;
  excerpt: string;
  date: string;
  image: Media;
};

export type TextBlock = { title: string; text: string };

export type Person = { name: string; role?: string; quote: string };

export type ContactsContent = {
  heading: string;
  headquarters: string;
  dubai: string;
  offices: string;
  tashkent: string;
  almaty: string;
};

/** Props every public page receives. */
export type SitePageProps<Props> = Props & {
  locale: string;
  seo: SeoData;
  breadcrumbs?: Crumb[];
};
