'use client';

import { Download, FileText, FolderOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { apiUrl } from '@/lib/api/client';

import Link from '@/components/link';
import { EmptyState } from '@/components/ui/empty-state';
import { BackLink, PageTitle } from '@/components/ui/typography';
import { MitiNav } from '@/features/miti/components/ui';
import { formatFileSize } from '@/features/miti/format';
import type { Material, MaterialCategory } from '@/features/miti/types';

export function MitiMaterials({ categories }: { categories: MaterialCategory[] }) {
  const { t } = useTranslation();

  return (
    <>
      <PageTitle subtitle={t('miti.materials.subtitle')}>{t('miti.materials.title')}</PageTitle>
      <MitiNav />
      {categories.length === 0 ? (
        <EmptyState icon={FolderOpen} title={t('miti.materials.empty')} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <Link href={`/office/miti/materials/${category.id}`} className="flex h-full items-start gap-4 rounded-card border border-line bg-white p-5 hover:shadow-card">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-lavender text-primary-deep">
                  <FolderOpen aria-hidden="true" size={24} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] font-bold text-ink">{category.title}</span>
                  {category.description && <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{category.description}</span>}
                  <span className="mt-2 block text-sm text-muted">{t('miti.materials.filesCount', { count: category.materials_count })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function MitiMaterialCategory({ category, materials }: { category: MaterialCategory; materials: Material[] }) {
  const { t } = useTranslation();
  const units: [string, string, string, string] = [t('miti.units.b'), t('miti.units.kb'), t('miti.units.mb'), t('miti.units.gb')];

  return (
    <>
      <BackLink href="/office/miti/materials">{t('miti.materials.back')}</BackLink>
      <PageTitle className="mt-4" subtitle={category.description ?? undefined}>
        {category.title}
      </PageTitle>
      <MitiNav />
      {materials.length === 0 ? (
        <EmptyState icon={FileText} title={t('miti.materials.emptyCategory')} />
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line bg-white">
          {materials.map((material) => (
            <li key={material.id} className="flex flex-wrap items-center gap-4 p-4 sm:px-5">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-lavender-soft text-xs font-extrabold text-primary uppercase">
                {material.file_extension}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-ink">{material.title}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {material.original_filename} · {formatFileSize(material.file_size, units)}
                </p>
                {material.description && <p className="mt-1 text-sm text-muted">{material.description}</p>}
              </div>
              {/* Streamed by the API after the access check; never a public file URL. */}
              <a
                href={apiUrl(`/miti/materials/${material.id}/download`)}
                download={material.original_filename}
                className="inline-flex min-h-11 items-center gap-2 rounded-control bg-lavender-soft px-4 text-[15px] font-bold text-primary hover:bg-lavender"
              >
                <Download aria-hidden="true" size={18} />
                {t('miti.materials.download')}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
