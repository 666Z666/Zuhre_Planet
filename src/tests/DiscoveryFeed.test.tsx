import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DiscoveryFeed } from '@/components/DiscoveryFeed';

describe('DiscoveryFeed', () => {
  it('gerçek yayın yokken sahte profil ve sayaçlar yerine dürüst boş durum gösterir', () => {
    render(<DiscoveryFeed />);

    expect(screen.getByRole('status')).toHaveTextContent('Henüz yayınlanmış keşif içeriği yok.');
    expect(screen.queryByText('Elara Moon')).not.toBeInTheDocument();
    expect(screen.queryByText('2.4K')).not.toBeInTheDocument();
    expect(screen.queryByText('LIVE')).not.toBeInTheDocument();
  });
});
