'use client';

import { createContext, useContext, useState } from 'react';

import { useRouter } from 'next/navigation';
import { Check, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { api } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { useApiForm } from '@/lib/forms/use-api-form';

import { Button } from '@/components/ui/button';
import { cn } from '@/components/ui/cn';
import { EmptyState } from '@/components/ui/empty-state';
import { Segmented } from '@/components/ui/segmented';
import {
  AdminPageHeader,
  Panel,
  PanelHeader,
} from '@/features/admin/components/panel';
import { Pager, type PaginatorLink } from '@/features/admin/components/pager';
import {
  FormAlert,
  SelectField,
  TextField,
} from '@/features/auth/components/form-field';

type Region = { id: number; name: string; country: string };
type District = { id: number; name: string; region: Region };
type Country = 'UZ' | 'KZ';

type Props = {
  country: string;
  regions: Region[];
  districts: { data: District[]; links: PaginatorLink[] };
  regionId: number | null;
};

export default function Geography({
  country,
  regions,
  districts,
  regionId,
}: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [geographyError, setGeographyError] = useState<string | null>(null);
  const region = useApiForm({ country, name: '' });
  const district = useApiForm({ region_id: '', name: '' });
  const currentCountry: Country = country === 'KZ' ? 'KZ' : 'UZ';

  return (
    <GeographyErrorContext value={setGeographyError}>
      <AdminPageHeader
        title={t('admin.geography.title')}
        description={t('admin.geography.subtitle')}
      />

      <Panel padding="md" className="mb-5">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <p className="mb-2 text-[15px] font-bold text-ink">
              {t('admin.geography.country')}
            </p>
            <Segmented
              label={t('admin.geography.country')}
              value={currentCountry}
              options={[
                { value: 'UZ', label: t('admin.markets.UZ') },
                { value: 'KZ', label: t('admin.markets.KZ') },
              ]}
              onChange={(value) =>
                router.push(
                  `/office/admin/geography?${new URLSearchParams({ country: value })}`,
                )
              }
            />
          </div>

          <SelectField
            className="w-full sm:w-72"
            label={t('admin.geography.regionFilter')}
            value={regionId ?? ''}
            onChange={(event) =>
              router.push(
                `/office/admin/geography?${new URLSearchParams(
                  event.target.value === ''
                    ? { country }
                    : { country, region_id: event.target.value },
                )}`,
                { scroll: false },
              )
            }
          >
            <option value="">{t('admin.geography.allRegions')}</option>
            {regions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </SelectField>
        </div>
      </Panel>

      {geographyError && (
        <FormAlert className="mb-5">{geographyError}</FormAlert>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel as="section" aria-labelledby="geography-regions-title">
          <PanelHeader
            id="geography-regions-title"
            title={t('admin.geography.regions')}
          />

          <form
            className="flex items-start gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              region.transform((data) => ({ ...data, country }));
              void region.post('admin/regions', {
                onSuccess: () => {
                  region.reset('name');
                  router.refresh();
                },
              });
            }}
          >
            <TextField
              className="min-w-0 flex-1"
              label={t('admin.geography.regionName')}
              labelHidden
              placeholder={t('admin.geography.regionName')}
              required
              maxLength={255}
              value={region.data.name}
              onChange={(event) => region.setData('name', event.target.value)}
              error={region.errors.name ?? region.errors.country}
            />
            <Button
              type="submit"
              className="h-13 shrink-0"
              disabled={region.processing}
              icon={<Plus aria-hidden="true" size={20} strokeWidth={1.75} />}
            >
              <span className="sr-only sm:not-sr-only">
                {t('admin.geography.addRegion')}
              </span>
            </Button>
          </form>

          {regions.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title={t('admin.geography.emptyRegions')}
            />
          ) : (
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {regions.map((item) => (
                <NameEditor
                  key={item.id}
                  name={item.name}
                  url={`admin/regions/${item.id}`}
                />
              ))}
            </ul>
          )}
        </Panel>

        <Panel as="section" aria-labelledby="geography-districts-title">
          <PanelHeader
            id="geography-districts-title"
            title={t('admin.geography.districts')}
          />

          <form
            className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-start"
            onSubmit={(event) => {
              event.preventDefault();
              void district.post('admin/districts', {
                onSuccess: () => {
                  district.reset('name');
                  router.refresh();
                },
              });
            }}
          >
            <SelectField
              label={t('admin.geography.region')}
              labelHidden
              required
              value={district.data.region_id}
              onChange={(event) =>
                district.setData('region_id', event.target.value)
              }
              error={district.errors.region_id}
            >
              <option value="">{t('admin.common.choose')}</option>
              {regions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </SelectField>
            <TextField
              label={t('admin.geography.districtName')}
              labelHidden
              placeholder={t('admin.geography.districtName')}
              required
              maxLength={255}
              value={district.data.name}
              onChange={(event) => district.setData('name', event.target.value)}
              error={district.errors.name}
            />
            <Button
              type="submit"
              className="h-13"
              disabled={district.processing}
              icon={<Plus aria-hidden="true" size={20} strokeWidth={1.75} />}
            >
              <span className="sm:sr-only">
                {t('admin.geography.addDistrict')}
              </span>
            </Button>
          </form>

          {districts.data.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title={t('admin.geography.emptyDistricts')}
            />
          ) : (
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {districts.data.map((item) => (
                <NameEditor
                  key={item.id}
                  name={item.name}
                  description={item.region.name}
                  url={`admin/districts/${item.id}`}
                />
              ))}
            </ul>
          )}

          <Pager links={districts.links} />
        </Panel>
      </div>
    </GeographyErrorContext>
  );
}

/** Reports a refused deletion (a region or district still in use). */
const GeographyErrorContext = createContext<(message: string | null) => void>(
  () => undefined,
);

function NameEditor({
  name,
  url,
  description,
}: {
  name: string;
  url: string;
  description?: string;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const onDeleteError = useContext(GeographyErrorContext);
  const [editing, setEditing] = useState(false);
  const form = useApiForm({ name });

  const iconButton =
    'inline-flex size-11 shrink-0 items-center justify-center rounded-control transition-colors';

  return (
    <li className="py-2.5">
      {editing ? (
        <form
          className="flex items-start gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void form.patch(url, {
              onSuccess: () => {
                setEditing(false);
                router.refresh();
              },
            });
          }}
        >
          <TextField
            className="min-w-0 flex-1"
            label={t('admin.geography.nameFor', { name })}
            labelHidden
            required
            maxLength={255}
            autoFocus
            value={form.data.name}
            onChange={(event) => form.setData('name', event.target.value)}
            error={form.errors.name}
          />
          <button
            type="submit"
            disabled={form.processing}
            className={cn(
              iconButton,
              'mt-1 bg-primary text-white hover:bg-primary-hover disabled:opacity-50',
            )}
          >
            <Check aria-hidden="true" size={20} strokeWidth={2} />
            <span className="sr-only">{t('admin.common.save')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              form.reset();
              form.clearErrors();
              setEditing(false);
            }}
            className={cn(iconButton, 'mt-1 text-muted hover:bg-lavender-soft')}
          >
            <X aria-hidden="true" size={20} strokeWidth={1.75} />
            <span className="sr-only">{t('admin.common.cancel')}</span>
          </button>
        </form>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 text-[15px]">
            <span className="block font-semibold break-words text-ink">
              {name}
            </span>
            {description && (
              <span className="block text-sm text-muted">{description}</span>
            )}
          </p>
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              onClick={() => setEditing(true)}
              title={t('admin.geography.editName', { name })}
              className={cn(
                iconButton,
                'text-ink hover:bg-lavender-soft hover:text-primary',
              )}
            >
              <Pencil aria-hidden="true" size={19} strokeWidth={1.75} />
              <span className="sr-only">
                {t('admin.geography.editName', { name })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteError(null);
                api
                  .delete(url)
                  .then(() => router.refresh())
                  .catch((error: unknown) =>
                    onDeleteError(
                      isApiError(error)
                        ? (error.errors.geography ?? error.message)
                        : String(error),
                    ),
                  );
              }}
              title={t('admin.geography.removeName', { name })}
              className={cn(iconButton, 'text-red-700 hover:bg-red-50')}
            >
              <Trash2 aria-hidden="true" size={19} strokeWidth={1.75} />
              <span className="sr-only">
                {t('admin.geography.removeName', { name })}
              </span>
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
