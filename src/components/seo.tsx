export type SeoData = {
  title: string;
  description: string;
  canonical: string;
  alternates: Record<string, string>;
  image: string;
  noindex: boolean;
  type?: 'website' | 'article' | 'product';
  /** Schema.org objects rendered as JSON-LD. */
  jsonLd?: Array<Record<string, unknown>>;
};

/**
 * Structured data of a public page. The other SEO tags come from the page's
 * metadata (see lib/seo.ts); product pages also declare og:type=product.
 */
export function Seo({ seo }: { seo: SeoData; locale?: string }) {
  return (
    <>
      {seo.type === 'product' && <meta property="og:type" content="product" />}
      {seo.jsonLd?.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
          }}
        />
      ))}
    </>
  );
}
