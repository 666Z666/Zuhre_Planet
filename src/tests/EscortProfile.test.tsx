import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EscortProfile from '@/pages/EscortProfile';
import { listingService } from '@/services/listingService';

const { revealContactMock } = vi.hoisted(() => ({ revealContactMock: vi.fn() }));
vi.mock('@/services/listingService', () => ({
  listingService: {
    getListingById: vi.fn(),
    revealContact: revealContactMock,
  },
}));
vi.mock('wouter', () => ({
  Link: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} {...props}>{children}</a>,
  useParams: () => ({ id: '17' }),
}));
vi.mock('@/components/Footer', () => ({ Footer: () => <footer /> }));
vi.mock('react-helmet-async', () => ({ Helmet: () => null }));

const getListingById = vi.mocked(listingService.getListingById);

beforeEach(() => { vi.clearAllMocks(); });

describe('EscortProfile', () => {
  it('shows sourced listing basics without verification, activity, review or pricing claims', async () => {
    getListingById.mockResolvedValue({
      id: 17,
      stageName: 'Stage A',
      displayName: 'Ada',
      age: 24,
      city: 'İstanbul',
      district: 'Kadıköy',
      avatarUrl: '/portrait.jpg',
      membershipTier: 'free',
      rating: 4.8,
      reviewCount: 40,
      isOnline: true,
      services: ['sample'],
      biography: 'Paylaşılan açıklama',
      rates: { hourly: 1000, currency: 'TRY' },
      verificationStatus: 'verified',
      viewCount: 500,
    });

    render(<EscortProfile />);

    expect(await screen.findByRole('heading', { name: 'Ada' })).toBeInTheDocument();
    expect(screen.getByText(/Yaş bilgisi ilan sahibi beyanıdır/)).toBeInTheDocument();
    expect(screen.getByText('Paylaşılan açıklama')).toBeInTheDocument();
    expect(screen.getByText(/randevu, buluşma, rezervasyon veya ödeme ayarlamaz/)).toBeInTheDocument();
    expect(screen.queryByText(/doğrulanmış deneyim|yorumlar|ONLINE|₺|\b500\b/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Güvenlik bilgileri' })).toHaveAttribute('href', '/safety');
  });

  it('reveals contact only through the listing service when the visitor activates a contact action', async () => {
    getListingById.mockResolvedValue({
      id: 17, stageName: 'Stage A', displayName: 'Ada', age: 24, city: 'İstanbul', district: 'Kadıköy',
      avatarUrl: '/portrait.jpg', membershipTier: 'free', rating: 0, isOnline: false, services: [],
    });
    revealContactMock.mockResolvedValue({ error: 'İletişim bağlantısı yok.' });

    render(<EscortProfile />);
    await screen.findByRole('heading', { name: 'Ada' });
    screen.getByRole('button', { name: 'Telefonla iletişim' }).click();
    await waitFor(() => expect(revealContactMock).toHaveBeenCalledWith(17, 'phone'));
    expect(screen.queryByText('İletişim bağlantısı yok.')).not.toBeInTheDocument();
  });
});
