import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HelmetProvider } from 'react-helmet-async';
import RegionalDirectory from '@/pages/RegionalDirectory';
import { getRegionalDistricts } from '@/data/regionalDirectory';

vi.mock('wouter', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} {...props}>{children}</a>,
  useParams: () => ({ city: 'istanbul' }),
}));

describe('RegionalDirectory live storefront links', () => {
  it('links the city and each official district to separate /konum storefront routes', () => {
    render(<HelmetProvider><RegionalDirectory /></HelmetProvider>);
    expect(screen.getByRole('link', { name: 'İstanbul ilan vitrini', exact: true })).toHaveAttribute('href', '/konum/istanbul');
    for (const district of getRegionalDistricts('istanbul')) {
      expect(screen.getByRole('link', { name: `${district.name}, İstanbul ilan vitrini sayfasını aç` }))
        .toHaveAttribute('href', `/konum/istanbul/${district.slug}`);
    }
  });
});

