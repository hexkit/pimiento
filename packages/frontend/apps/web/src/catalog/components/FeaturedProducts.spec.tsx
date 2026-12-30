import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { featuredProducts } from '../data/featuredProducts.ts';
import { FeaturedProducts } from './FeaturedProducts.tsx';

describe(FeaturedProducts, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<FeaturedProducts />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render a link to every product', () => {
      expect(
        screen
          .getByRole('link', { name: 'Browse all products' })
          .getAttribute('href'),
      ).toBe('/search');
    });

    it('should render a card per featured product', () => {
      expect(screen.getAllByRole('article')).toHaveLength(
        featuredProducts.length,
      );
    });
  });
});
