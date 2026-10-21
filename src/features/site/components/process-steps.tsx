import type { Media, TextBlock } from '../types';
import { SiteImage } from './site-image';

/** «Как начать»: the real five-step sequence, numbered. */
export function ProcessSteps({
  steps,
  images,
}: {
  steps: TextBlock[];
  images: Array<Media | undefined>;
}) {
  return (
    <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-5">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="flex gap-5 border-t border-line py-7 lg:flex-col lg:gap-4"
        >
          <div className="flex shrink-0 flex-col items-start gap-4">
            <span className="text-sm leading-5 font-bold text-primary tabular-nums">
              {index + 1}
            </span>
            {images[index] && (
              <SiteImage
                media={images[index]}
                alt=""
                sizes="64px"
                width={64}
                height={64}
                className="size-16 rounded-2xl bg-lavender-soft object-cover"
              />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-xl leading-7 font-bold">{step.title}</h3>
            <p className="text-default-600">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
