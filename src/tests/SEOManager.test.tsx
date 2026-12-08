import { HelmetProvider } from 'react-helmet-async';
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SEOManager } from '@/components/SEOManager';

afterEach(() => {
  cleanup();
  document.head.querySelectorAll('[data-rh="true"]').forEach((element) => element.remove());
});

describe('SEOManager', () => {
  it('varsayılan olarak noindex/nofollow uygular ve doğrulanmamış anahtar kelime/canonical üretmez', async () => {
    render(
      <HelmetProvider>
        <SEOManager canonical="https://example.com/page" noindex={false} />
      </HelmetProvider>,
    );

    await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    ));
    expect(document.head.querySelector('meta[name="keywords"]')).toBeNull();
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:image"]')).toHaveAttribute(
      'content',
      '/og-image.jpg',
    );
  });

  it('anahtar kelimeleri yalnızca açıkça verildiğinde yazar', async () => {
    render(
      <HelmetProvider>
        <SEOManager title="Test sayfası" keywords={['doğrulanmış örnek']} />
      </HelmetProvider>,
    );

    await waitFor(() => expect(document.head.querySelector('meta[name="keywords"]')).toHaveAttribute(
      'content',
      'doğrulanmış örnek',
    ));
  });
});
