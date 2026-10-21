import type { Media, Person } from '../types';
import { SiteImage } from './site-image';

/** Founders as a row of portraits — name, role and their words. */
export function Founders({
  founders,
  portraits,
}: {
  founders: Array<Required<Person>>;
  portraits: Media[];
}) {
  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {founders.map((founder, index) => (
        <li key={founder.name} className="flex flex-col gap-5">
          <SiteImage
            media={portraits[index]}
            alt={founder.name}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
            className="aspect-[4/5] w-full rounded-[1.75rem] bg-lavender object-cover"
          />
          <div className="flex flex-col gap-1">
            <h3 className="text-[1.375rem] leading-7 font-bold">
              {founder.name}
            </h3>
            <p className="text-sm leading-5 font-medium text-muted">
              {founder.role}
            </p>
          </div>
          <blockquote className="max-w-[40ch] text-default-700">
            «{founder.quote}»
          </blockquote>
        </li>
      ))}
    </ul>
  );
}
