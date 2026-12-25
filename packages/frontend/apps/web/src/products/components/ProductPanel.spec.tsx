import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ProductPanel } from './ProductPanel.tsx';

describe(ProductPanel, () => {
  describe('having a description', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductPanel description="Everything for sale." heading="Products">
            <p>Content</p>
          </ProductPanel>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a region named by its heading', () => {
        expect(
          screen.getByRole('region', { name: 'Products' }).textContent,
        ).toBe('ProductsEverything for sale.Content');
      });
    });
  });

  describe('having no description', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductPanel heading="Products" isWide>
            <p>Content</p>
          </ProductPanel>,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render only the heading and the content', () => {
        expect(
          screen.getByRole('region', { name: 'Products' }).textContent,
        ).toBe('ProductsContent');
      });
    });
  });
});
