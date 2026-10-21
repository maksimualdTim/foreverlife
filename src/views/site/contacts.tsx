'use client';

import { ContactsPanel } from '@/features/site/components/contacts-panel';
import { SiteHero } from '@/features/site/components/site-hero';
import { SitePage } from '@/features/site/components/site-page';
import type { ContactsContent, SitePageProps } from '@/features/site/types';

type ContactsProps = SitePageProps<{
  content: { title: string; intro: string; contacts: ContactsContent };
}>;

export default function Contacts(props: ContactsProps) {
  const { seo, breadcrumbs, content } = props;

  return (
    <SitePage seo={seo}>
      <SiteHero
        breadcrumbs={breadcrumbs}
        title={content.title}
        intro={content.intro}
        footer={
          <div className="relative pb-16 lg:pb-24">
            <ContactsPanel
              contacts={content.contacts}
              headingLevel="h2"
              tone="dark"
            />
          </div>
        }
      />
    </SitePage>
  );
}
