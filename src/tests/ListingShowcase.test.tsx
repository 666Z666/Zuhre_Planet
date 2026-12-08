import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { groupListingsByShowcaseArea, ListingShowcase } from '@/components/home/ListingShowcase';
import { listingService } from '@/services/listingService';
import type { ListingProfile, MembershipTier } from '@/types/domain';

vi.mock('@/services/listingService', () => ({
  listingService: { getListings: vi.fn() },
}));

vi.mock('wouter', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

function profile(id: string, membershipTier: MembershipTier, age = 25): ListingProfile {
  return {
    id,
    stageName: `Stage ${id}`,
    displayName: `Profile ${id}`,
    age,
    city: 'İstanbul',
    district: 'Kadıköy',
    avatarUrl: '/brand/placeholders/portrait-1.svg',
    membershipTier,
    rating: 0,
    isOnline: false,
    services: [],
  };
}

const getListings = vi.mocked(listingService.getListings);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('groupListingsByShowcaseArea', () => {
  it('maps current and legacy tiers into three display-only bands', () => {
    const groups = groupListingsByShowcaseArea([
      profile('vip', 'vip'),
      profile('diamond', 'diamond'),
      profile('platinum', 'platinum'),
      profile('gold', 'gold'),
      profile('elite', 'elite'),
      profile('standard', 'standard'),
      profile('free', 'free'),
    ]);

    expect(groups.gold.map((item) => item.id)).toEqual(['vip', 'diamond', 'gold']);
    expect(groups.platinum.map((item) => item.id)).toEqual(['platinum']);
    expect(groups.bronze.map((item) => item.id)).toEqual(['elite', 'standard', 'free']);
  });

  it('does not render profiles with missing, fractional or under-18 age data', () => {
    const groups = groupListingsByShowcaseArea([
      profile('adult', 'vip', 18),
      profile('minor', 'vip', 17),
      profile('fractional', 'gold', 20.5),
      { ...profile('missing', 'free'), age: Number.NaN },
    ]);

    expect(groups.gold.map((item) => item.id)).toEqual(['adult']);
    expect(groups.platinum).toEqual([]);
    expect(groups.bronze).toEqual([]);
  });
});

describe('ListingShowcase', () => {
  it('loads newest listings in Gold, Platin, Bronz order with horizontal Gold and portrait lower cards', async () => {
    getListings.mockResolvedValue([
      profile('vip-1', 'vip'),
      profile('platinum-1', 'platinum'),
      profile('free-1', 'free'),
    ]);

    render(<ListingShowcase />);

    const upperLink = await screen.findByRole('link', { name: 'Profili görüntüle: Profile vip-1' });
    const platinumLink = screen.getByRole('link', { name: 'Profili görüntüle: Profile platinum-1' });
    const lowerLink = screen.getByRole('link', { name: 'Profili görüntüle: Profile free-1' });

    expect(upperLink).toHaveAttribute('href', '/profile/vip-1');
    expect(upperLink.querySelector('[data-layout]')).toHaveAttribute('data-layout', 'horizontal');
    expect(platinumLink.querySelector('[data-layout]')).toHaveAttribute('data-layout', 'portrait');
    expect(lowerLink.querySelector('[data-layout]')).toHaveAttribute('data-layout', 'portrait');
    expect(screen.getByTestId('showcase-grid-gold')).toHaveClass('grid-cols-1', 'lg:grid-cols-2');
    expect(screen.getByTestId('showcase-grid-platinum')).toHaveClass(
      'grid-cols-2',
      'sm:grid-cols-3',
      'lg:grid-cols-4',
    );
    expect(getListings).toHaveBeenCalledWith({ sortBy: 'newest', limit: 24 });
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Gold Alan', 'Platin Alan', 'Bronz Alan']);
    expect(screen.queryByText('ONLINE')).not.toBeInTheDocument();
    expect(screen.queryByText(/₺/)).not.toBeInTheDocument();
  });

  it('renders supplied city/district profiles without a second listing query', () => {
    const profiles = [profile('district-1', 'platinum')];
    render(<ListingShowcase profiles={profiles} />);
    expect(screen.getByRole('link', { name: 'Profili görüntüle: Profile district-1' })).toHaveAttribute('href', '/profile/district-1');
    expect(getListings).not.toHaveBeenCalled();
    expect(screen.queryByRole('link', { name: 'Tüm ilanları görüntüle' })).not.toBeInTheDocument();
  });

  it('shows explicit empty states instead of fabricated profiles', async () => {
    getListings.mockResolvedValue([]);
    render(<ListingShowcase />);

    await waitFor(() => {
      expect(screen.getAllByText('Bu alanda şu anda listelenecek ilan bulunmuyor.')).toHaveLength(3);
    });
    expect(screen.queryByRole('link', { name: /Profili görüntüle:/ })).not.toBeInTheDocument();
  });
});
