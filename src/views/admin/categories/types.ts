export const categoryLocales = ['ru', 'uz', 'kk'] as const;

export type CategoryLocale = (typeof categoryLocales)[number];

export type AdminCategory = {
  id: number;
  slug: string;
  name: string;
  translations: Record<CategoryLocale, { name: string }>;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  products_count: number;
};
