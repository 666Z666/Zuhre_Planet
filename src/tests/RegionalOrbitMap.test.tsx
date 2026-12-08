import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RegionalOrbitMap } from '@/components/home/RegionalOrbitMap';
import { LAUNCH_CITY_SLUG } from '@/data/launchRegion';
import { getRegionalDistricts } from '@/data/regionalDirectory';

vi.mock('wouter', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} {...props}>{children}</a>,
}));

describe('RegionalOrbitMap', () => {
  it('renders accessible links for exactly the 14 district storefront routes', () => {
    render(<RegionalOrbitMap />);
    const districts = getRegionalDistricts(LAUNCH_CITY_SLUG);

    expect(districts).toHaveLength(14);
    for (const district of districts) {
      expect(screen.getByRole('link', { name: `${district.name} ilçe vitrini sayfasını aç` }))
        .toHaveAttribute('href', `/konum/istanbul/${district.slug}`);
    }

    expect(screen.getByRole('link', { name: 'Bölge rehberi' })).toHaveAttribute('href', '/bolgeler');
    expect(screen.getByText(/coğrafi koordinat, talep veya ilan yoğunluğu göstermez/)).toBeInTheDocument();
    expect(screen.getByText(/Gerçek ilan stoğu gösterilmez/)).toBeInTheDocument();
  });
});
