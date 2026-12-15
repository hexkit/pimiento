import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import HomePage from './page.tsx';

describe(HomePage, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<HomePage />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render the landing sections', () => {
      expect(
        screen
          .getAllByRole('heading', { level: 2 })
          .map((heading: HTMLElement): string | null => heading.textContent),
      ).toStrictEqual(['Shop by category', 'Fresh this week', 'Why Pimiento']);
    });
  });
});
