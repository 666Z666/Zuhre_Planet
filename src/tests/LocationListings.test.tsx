import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LocationListings from '@/pages/LocationListings';
import { getRegionalDistricts } from '@/data/regionalDirectory';
import { LAUNCH_CITY_SLUG } from '@/data/launchRegion';
import { listingService } from '@/services/listingService';
import type { ListingProfile } from '@/types/domain';

const routeParams = vi.hoisted(() => ({ city: 'istanbul', district: 'kadikoy' as string | undefined }));

vi.mock('wouter', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} {...props}>{children}</a>,
  useParams: () => routeParams,
}));
vi.mock('@/contexts/LanguageContext', () => ({ useT: () => (key: string) => key }));
vi.mock('@/services/listingService', () => ({ listingService: { getListings: vi.fn() } }));

const getListings = vi.mocked(listingService.getListings);
const profile: ListingProfile = {
  id: 'district-listing', displayName: 'District Profile', stageName: 'District Profile', age: 26,
  city: 'İstanbul', district: 'Kadıköy', avatarUrl: '/portrait.svg', membershipTier: 'platinum',
  rating: 0, isOnline: false, services: [],
};

beforeEach(() => {
  routeParams.city = 'istanbul';
  routeParams.district = 'kadikoy';
  vi.clearAllMocks();
});

describe('LocationListings district storefront', () => {
  it('requests only the selected district from the listing service', async () => {
    getListings.mockResolvedValue([profile]);
    render(<HelmetProvider><LocationListings /></HelmetProvider>);

    expect(await screen.findByRole('link', { name: 'Profili görüntüle: District Profile' }))
      .toHaveAttribute('href', '/profile/district-listing');
    await waitFor(() => expect(getListings).toHaveBeenCalledTimes(1));
    expect(getListings).toHaveBeenCalledWith({ city: 'İstanbul', district: 'Kadıköy', limit: 100 });
    expect(screen.getByRole('heading', { name: 'Platin Alan' })).toBeInTheDocument();
  });

  it('uses the city root only as a no-inventory district directory', async () => {
    routeParams.district = undefined;
    render(<HelmetProvider><LocationListings /></HelmetProvider>);

    expect(await screen.findByRole('heading', { name: 'İlçe vitrini seçin' })).toBeInTheDocument();
    for (const district of getRegionalDistricts(LAUNCH_CITY_SLUG)) {
      expect(screen.getByRole('link', { name: `${district.name} vitrini` }))
        .toHaveAttribute('href', `/konum/istanbul/${district.slug}`);
    }
    expect(getListings).not.toHaveBeenCalled();
  });

  it('does not call the API for out-of-scope city or district routes', async () => {
    routeParams.district = 'sisli';
    render(<HelmetProvider><LocationListings /></HelmetProvider>);

    expect(await screen.findByRole('alert')).toHaveTextContent('Bu yol ilk yayın kapsamındaki 14 ilçe arasında değil');
    expect(getListings).not.toHaveBeenCalled();
  });
});
