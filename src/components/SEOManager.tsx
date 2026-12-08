/**
 * SEO Manager Component
 *
 * Centralizes page metadata while keeping the site's current noindex policy.
 * Public indexing and canonical URLs require a separate, explicit release decision.
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOManagerProps {
  title?: string;
  description?: string;
  /** Add only terms validated by keyword research; no inferred defaults are emitted. */
  keywords?: string[];
  ogImage?: string;
  ogType?: 'website' | 'article' | 'profile';
  /** Retained for existing call sites; not emitted while public indexing is disabled. */
  canonical?: string;
  /** Retained for existing call sites; the global noindex policy remains mandatory. */
  noindex?: boolean;
}

export function SEOManager({
  title = 'Zühre Planet - Gecenin Yıldızları',
  description = 'Zühre Planet, 18 yaş ve üzerindeki yetişkinlere yönelik bir ilan platformudur. İlanlar yayın öncesi incelenir; platform randevu veya ödeme aracılığı yapmaz.',
  keywords,
  ogImage = '/og-image.jpg',
  ogType = 'website',
}: SEOManagerProps) {
  const siteName = 'Zühre Planet';
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="noindex, nofollow" />
      {keywords && keywords.length > 0 && <meta name="keywords" content={keywords.join(', ')} />}

      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={ogImage} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="theme-color" content="#04140f" />
    </Helmet>
  );
}
