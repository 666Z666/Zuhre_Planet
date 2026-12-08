import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StoryRingGallery } from '@/components/StoryRing';
import type { UserStoryGroup } from '@/components/CosmicStories';

vi.mock('@/components/CosmicStories', () => ({
  CosmicStories: ({ onClose }: { onClose: () => void }) => (
    <div role="dialog" aria-label="Hikâye görüntüleyici">
      <button type="button" onClick={onClose}>Hikâyeyi Kapat</button>
    </div>
  ),
}));

const storyGroups: UserStoryGroup[] = [{
  userId: 'profile-1',
  userName: 'Elara',
  avatar: '/avatar.svg',
  items: [{ id: 'story-1', type: 'image', url: '/story.svg' }],
}];

describe('StoryRingGallery', () => {
  it('hikâye düğmesini klavyeyle açar ve kapatınca odağı tetikleyiciye döndürür', async () => {
    const user = userEvent.setup();
    render(<StoryRingGallery storyGroups={storyGroups} />);

    const trigger = screen.getByRole('button', { name: 'Elara hikâyesini aç' });
    trigger.focus();
    await act(async () => user.keyboard('{Enter}'));

    expect(screen.getByRole('dialog', { name: 'Hikâye görüntüleyici' })).toBeInTheDocument();
    await act(async () => user.click(screen.getByRole('button', { name: 'Hikâyeyi Kapat' })));
    expect(trigger).toHaveFocus();
  });

  it('hikâye verisi yokken gerçek bir boş durum bildirir', () => {
    render(<StoryRingGallery storyGroups={[]} />);

    expect(screen.getByRole('status')).toHaveTextContent('Henüz yayınlanmış hikâye yok.');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
