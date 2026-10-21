import { useState } from 'react';

import { useTranslation } from 'react-i18next';

import { cn } from '@/components/ui/cn';

import { type GalleryItem, isVideo } from '../types';
import { AutoVideo } from './auto-video';
import { Lightbox, type LightboxImage } from './lightbox';
import { SiteImage } from './site-image';

/** Tile sizes repeating every six items (grid-flow-dense fills the gaps). */
const spans = ['col-span-2 row-span-2', '', '', 'row-span-2', '', 'col-span-2'];

/**
 * Community photos and videos as a mosaic of different tile sizes. Photos
 * open in the lightbox; videos play muted while visible.
 */
export function MediaMosaic({
  label,
  items,
  caption,
}: {
  label: string;
  items: GalleryItem[];
  caption: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<number | null>(null);

  const images: Array<LightboxImage & { position: number }> = [];
  items.forEach((item, position) => {
    if (!isVideo(item)) {
      images.push({
        media: item,
        alt: `${label}, ${t('site.image', { number: position + 1 })}`,
        position,
      });
    }
  });

  return (
    <figure className="flex flex-col gap-4">
      <ul className="grid grid-flow-dense auto-rows-[9rem] grid-cols-2 gap-2 sm:auto-rows-[11rem] sm:gap-3 md:grid-cols-4 lg:auto-rows-[13rem]">
        {items.map((item, position) => {
          const tile = cn(
            'relative overflow-hidden rounded-[1.25rem] bg-night-soft',
            spans[position % spans.length],
          );

          if (isVideo(item)) {
            return (
              <li key={item.src} className={tile}>
                <AutoVideo
                  video={item}
                  label={`${label}, ${t('site.video', { number: position + 1 })}`}
                  className="size-full object-cover"
                />
              </li>
            );
          }

          const imageIndex = images.findIndex(
            (image) => image.position === position,
          );

          return (
            <li key={item.src} className={tile}>
              <button
                type="button"
                onClick={() => setOpen(imageIndex)}
                className="group block size-full cursor-zoom-in"
              >
                <SiteImage
                  media={item}
                  alt={images[imageIndex].alt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="size-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
                />
                <span className="sr-only">
                  {t('site.viewImage', { number: position + 1 })}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <figcaption className="text-sm leading-5 font-medium text-muted">
        {caption}
      </figcaption>
      <Lightbox
        images={images}
        index={open}
        label={label}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </figure>
  );
}
