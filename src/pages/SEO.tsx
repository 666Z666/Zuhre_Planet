import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description: string;
  ogImage?: string;
  schemaData?: Record<string, unknown>;
}

/**
 * Page-level title, description and share-card metadata.
 * This project currently stays noindex. Keyword terms, canonical/public URLs,
 * and default structured search data are intentionally not inferred here.
 */
export function SEO({ title, description, ogImage, schemaData }: SEOProps) {
  useEffect(() => {
    const siteName = 'Zühre Planet';
    const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;
    document.title = fullTitle;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', description);

    // Do not leave legacy inferred SEO targets or URLs behind during SPA navigation.
    document.querySelector('meta[name="keywords"]')?.remove();
    document.querySelector('link[rel="canonical"]')?.remove();
    document.querySelector('meta[property="og:url"]')?.remove();

    const ogTags: Record<string, string> = {
      'og:title': fullTitle,
      'og:description': description,
      'og:type': 'website',
      'og:image': ogImage || '/og-image.jpg',
      'twitter:card': 'summary_large_image',
      'twitter:title': fullTitle,
      'twitter:description': description,
    };

    Object.entries(ogTags).forEach(([property, content]) => {
      let meta = document.querySelector(`meta[property="${property}"]`) ||
        document.querySelector(`meta[name="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(property.startsWith('og:') ? 'property' : 'name', property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    });

    document.querySelector('script[data-type="seo-schema"]')?.remove();
    let schemaScript: HTMLScriptElement | null = null;
    if (schemaData) {
      schemaScript = document.createElement('script');
      schemaScript.setAttribute('data-type', 'seo-schema');
      schemaScript.type = 'application/ld+json';
      schemaScript.textContent = JSON.stringify(schemaData);
      document.head.appendChild(schemaScript);
    }

    return () => {
      schemaScript?.remove();
    };
  }, [title, description, ogImage, schemaData]);

  return null;
}

export default SEO;
