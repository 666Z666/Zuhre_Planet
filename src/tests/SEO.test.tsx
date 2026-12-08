import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SEO } from '@/pages/SEO';

afterEach(() => {
  cleanup();
  document.head.querySelectorAll('[data-type="seo-schema"]').forEach((element) => element.remove());
  document.head.querySelectorAll('meta[name="keywords"], link[rel="canonical"], meta[property="og:url"]').forEach((element) => element.remove());
});

describe('SEO page metadata', () => {
  it('keeps title and description without inferring keyword, canonical, public URL, or default schema data', async () => {
    render(<SEO title="Yardım sayfası" description="Destek ve güvenlik bilgileri." />);

    await waitFor(() => expect(document.title).toBe('Yardım sayfası | Zühre Planet'));
    expect(document.head.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      'Destek ve güvenlik bilgileri.',
    );
    expect(document.head.querySelector('meta[name="keywords"]')).toBeNull();
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
    expect(document.head.querySelector('script[data-type="seo-schema"]')).toBeNull();
  });
});
