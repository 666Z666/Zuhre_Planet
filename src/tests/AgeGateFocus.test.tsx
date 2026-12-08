import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AgeGateOverlay } from '@/components/AgeGateOverlay';
import { SkipLink } from '@/components/SkipLink';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('AgeGateOverlay focus return', () => {
  it('kabulden sonra odağı ana içerik skip linkine döndürür', async () => {
    render(
      <>
        <SkipLink />
        <main id="main-content" tabIndex={-1}>Ana içerik</main>
        <AgeGateOverlay />
      </>,
    );

    const accept = await screen.findByRole('button', { name: /evet, 18 yaşında veya daha büyüğüm/i });
    fireEvent.click(accept);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'Ana içeriğe geç' })).toHaveFocus();
  });
});
