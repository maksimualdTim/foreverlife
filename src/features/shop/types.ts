import type { SeoData } from '@/components/seo';

export type ShopImage = {
  src: string;
  srcset: string | null;
  width: number | null;
  height: number | null;
};

export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  image: ShopImage | null;
  /** Local-currency amount ("390000.00"); null while the rate is not set. */
  price: string | null;
  points: string | null;
  /** The product has an offer in the visitor's market. */
  available: boolean;
  inStock: boolean;
  favorited: boolean;
  url: string;
};

export type ProductSection = {
  title: string;
  /** Sanitized HTML (RichTextSanitizer). */
  content: string;
  /** «Label: value» paragraphs as rows, when the whole section has that shape. */
  rows: Array<{ label: string; value: string }> | null;
  /** The notes pyramid: shown open as rows. */
  notes: boolean;
};

export type ProductDetailsData = ProductCardData & {
  sku: string;
  category: { slug: string; name: string; url: string };
  description: string;
  sections: ProductSection[];
  images: ShopImage[];
  stock: number;
};

export type ProgramCode = 'pro' | 'elite';

export type ProgramData = {
  id: number;
  code: ProgramCode;
  label: string;
  name: string;
  description: string | null;
  points: string;
  months: number;
  price: string | null;
  url: string;
};

export type VariantCardData = {
  id: number;
  name: string;
  description: string | null;
  image: ShopImage | null;
  url: string;
};

export type VariantDetailsData = VariantCardData & {
  contents: Array<{
    id: number;
    name: string;
    quantity: number;
    image: ShopImage | null;
    url: string;
    inStock: boolean;
  }>;
  price: string | null;
  available: boolean;
};

/** What buying a package does to the partner's running one; the text comes from the server. */
export type PackageNotice = {
  type: 'extension' | 'downgrade';
  message: string;
};

/** How the partner's running package changes the purchase of a set. */
export type PurchaseTerms = {
  /** On a running PRO an ELITE set is sold only as an upgrade. */
  upgradeOnly: boolean;
  upgrade: {
    source: string;
    unitsTotal: string;
    localTotal: string;
    points: string;
    expiresAt: string;
    contents: Array<{ name: string; quantity: number; image: string | null }>;
  } | null;
  notice: PackageNotice | null;
};

export type CategoryTileData = {
  slug: string;
  name: string;
  image: ShopImage | null;
  url: string;
};

export type CursorPage<T> = {
  data: T[];
  next_page_url: string | null;
  prev_page_url: string | null;
};

export type QuoteLine = {
  id: number;
  type: 'product_purchase' | 'package_purchase' | 'package_upgrade';
  name: string;
  image: string | null;
  quantity: number;
  available: boolean;
  error: string | null;
  notice: PackageNotice | null;
  unitPrice: string | null;
  lineTotal: string | null;
  unitsTotal: string | null;
  points: string | null;
  linePoints: string | null;
  url: string | null;
  program: {
    label: string;
    variant: string | null;
    months: number;
    points: string;
  } | null;
  contents: Array<{ name: string; quantity: number; image: string | null }>;
};

export type Quote = {
  lines: QuoteLine[];
  /** Conventional units debited from the wallet. */
  total: string;
  /** The same amount in the local currency. */
  localTotal: string;
  points: string;
  quantity: number;
  currency: 'UZS' | 'KZT';
  rate: string;
  available: boolean;
  hasUpgrade: boolean;
};

export type ShopPageProps = {
  locale: string;
};

export type PublicShopPageProps = ShopPageProps & { seo: SeoData };
