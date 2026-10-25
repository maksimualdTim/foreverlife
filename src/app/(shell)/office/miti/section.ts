import { notFound } from 'next/navigation';

import type { MitiSection } from '@/features/miti/types';

export function sectionOf(value: string): MitiSection {
  if (value !== 'learning' && value !== 'media') {
    notFound();
  }

  return value;
}

export function idOf(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  return id;
}
