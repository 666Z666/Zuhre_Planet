import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SeductiveCard } from '@/components/ui/SeductiveCard';
import type { ListingProfile } from '@/types/domain';

vi.mock('@/contexts/AdminSettingsContext', () => ({
  useAdminSettings: () => ({
    settings: {
      showPremiumGlow: false,
      glowIntensity: 'medium',
      showVerificationBadge: true,
      badgePosition: 'top-left',
      maintenanceMode: false,
    },
  }),
}));

vi.mock('@/components/FavoriteButton', () => ({
  FavoriteButton: ({ className }: { className: string }) => (
    <button type="button" aria-label="Favorilere ekle" className={className} />
  ),
}));

const profile: ListingProfile = {
  id: 'profile-1',
  stageName: 'Elara',
  displayName: 'Elara Moon',
  age: 25,
  city: 'İstanbul',
  district: 'Kadıköy',
  avatarUrl: '/avatar.svg',
  membershipTier: 'free',
  verificationStatus: 'verified',
  rating: 0,
  isOnline: false,
  services: [],
};

describe('SeductiveCard', () => {
  it('hızlı görünüm düğmesi Enter ile açılır; doğrulama statüsü kimlik rozeti üretmez', async () => {
    const user = userEvent.setup();
    const onQuickView = vi.fn();
    render(<SeductiveCard profile={profile} onQuickView={onQuickView} />);

    const quickView = screen.getByRole('button', { name: 'Elara Moon, Kadıköy — profili hızlı görüntüle' });
    quickView.focus();
    await user.keyboard('{Enter}');

    expect(onQuickView).toHaveBeenCalledWith(profile);
    expect(screen.queryByText('ONAYLI')).not.toBeInTheDocument();
  });
});
