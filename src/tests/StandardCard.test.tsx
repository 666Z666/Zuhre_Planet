import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StandardCard } from '@/components/StandardCard';
import type { ListingProfile } from '@/types/domain';

vi.mock('@/contexts/ThemeContext', () => ({ useTheme: () => ({ theme: 'dark' }) }));
vi.mock('wouter', () => ({ useLocation: () => ['/', vi.fn()] }));

const profile: ListingProfile = {
  id: 'profile-2',
  stageName: 'Nova',
  displayName: 'Nova Sky',
  age: 25,
  city: 'İstanbul',
  district: 'Kadıköy',
  avatarUrl: '/avatar.svg',
  membershipTier: 'free',
  verificationStatus: 'verified',
  hasVerifiedBadge: true,
  rating: 0,
  isOnline: false,
  services: [],
};

describe('StandardCard', () => {
  it('bilinmeyen puan ve ücretleri uydurmaz, yaş/kimlik doğrulaması iddiası kurmaz', () => {
    render(<StandardCard profile={profile} />);

    expect(screen.getByText('Puan yok')).toBeInTheDocument();
    expect(screen.getByText('Ücret belirtilmemiş')).toBeInTheDocument();
    expect(screen.getByText('İLAN BİLGİLERİ KİMLİK VEYA YAŞ DOĞRULAMASI DEĞİLDİR')).toBeInTheDocument();
    expect(screen.queryByText('GÜVENİLİR VE DOĞRULANMIŞ PROFİL')).not.toBeInTheDocument();
  });
});
