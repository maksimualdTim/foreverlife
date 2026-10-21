import { Mail, MapPin, Phone, Send } from 'lucide-react';

import { cn } from '@/components/ui/cn';

import type { ContactsContent } from '../types';

/** Telegram, phone, e-mail, headquarters and offices in three columns. */
export function ContactsPanel({
  contacts,
  headingLevel: Heading = 'h3',
  tone = 'light',
}: {
  contacts: ContactsContent;
  headingLevel?: 'h2' | 'h3';
  tone?: 'light' | 'dark';
}) {
  const dark = tone === 'dark';
  const column = cn(
    'flex flex-col gap-3 border-t pt-6',
    dark ? 'border-white/15' : 'border-line-strong',
  );
  const heading = cn(
    'text-sm leading-5 font-medium',
    dark ? 'text-white/70' : 'text-muted',
  );
  const link = cn(
    'inline-flex min-h-11 items-center gap-3 rounded-lg text-lg font-bold break-all transition-colors',
    dark ? 'text-white hover:text-gold' : 'text-ink hover:text-primary',
  );
  const icon = cn('shrink-0', dark ? 'text-gold' : 'text-primary');
  const text = cn(
    'flex items-center gap-3 text-lg font-medium',
    dark ? 'text-white' : 'text-ink',
  );

  return (
    <div className="grid gap-10 md:grid-cols-3 md:gap-8">
      <section className={column}>
        <Heading className={heading}>{contacts.heading}</Heading>
        <a className={link} href="https://t.me/foreveradmin">
          <Send
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className={icon}
          />
          @foreveradmin
        </a>
        <a className={link} href="tel:+998200085528">
          <Phone
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className={icon}
          />
          +998 20 008 55 28
        </a>
        <a className={link} href="mailto:foreverlifepro@gmail.com">
          <Mail
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className={icon}
          />
          foreverlifepro@gmail.com
        </a>
      </section>
      <section className={column}>
        <Heading className={heading}>{contacts.headquarters}</Heading>
        <p className={text}>Forever Life FZ-LLC</p>
        <p className={text}>
          <MapPin
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className={icon}
          />
          {contacts.dubai}
        </p>
      </section>
      <section className={column}>
        <Heading className={heading}>{contacts.offices}</Heading>
        <p className={text}>
          <MapPin
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className={icon}
          />
          {contacts.tashkent}
        </p>
        <p className={text}>
          <MapPin
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className={icon}
          />
          {contacts.almaty}
        </p>
      </section>
    </div>
  );
}
