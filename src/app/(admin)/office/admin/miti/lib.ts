import { notFound } from 'next/navigation';

import type { MitiLanguage, MitiSection } from '@/features/miti/types';

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function sectionOf(value: string): MitiSection {
  if (value !== 'learning' && value !== 'media') {
    notFound();
  }

  return value;
}

export function single(value: string | string[] | undefined): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

export function languageOf(value: string | string[] | undefined): MitiLanguage | null {
  const language = single(value);

  return language === 'ru' || language === 'uz' || language === 'kk' ? language : null;
}
