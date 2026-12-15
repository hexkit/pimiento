import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen, within } from '@testing-library/react';

import { categories } from '../data/categories.ts';
import { CategoryGrid } from './CategoryGrid.tsx';

describe(CategoryGrid, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<CategoryGrid />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render every category', () => {
      expect(
        within(screen.getByRole('list'))
          .getAllByRole('heading', { level: 3 })
          .map((heading: HTMLElement): string | null => heading.textContent),
      ).toStrictEqual(categories.map(({ name }) => name));
    });
  });
});
