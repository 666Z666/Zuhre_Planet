import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SkipLink } from '@/components/SkipLink';

describe('SkipLink', () => {
  it('ana içeriğe atlar ve klavye odağı alabilir', () => {
    render(
      <>
        <SkipLink />
        <main id="main-content" tabIndex={-1}>
          Ana içerik
        </main>
      </>,
    );

    const link = screen.getByRole('link', { name: 'Ana içeriğe geç' });
    expect(link).toHaveAttribute('href', '#main-content');
    expect(document.querySelectorAll('main#main-content')).toHaveLength(1);

    link.focus();
    expect(link).toHaveFocus();
  });
});
