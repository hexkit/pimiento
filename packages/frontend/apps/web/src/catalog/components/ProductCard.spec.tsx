import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { featuredProducts } from '../data/featuredProducts.ts';
import { type Product } from '../models/Product.ts';
import { ProductCard } from './ProductCard.tsx';

const PRODUCT_FIXTURE: Product = featuredProducts[0] as Product;

describe(ProductCard, () => {
  describe('having a product with a label', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<ProductCard product={{ ...PRODUCT_FIXTURE, label: 'New' }} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the name, price and label', () => {
        expect(screen.getByRole('heading').textContent).toBe(
          PRODUCT_FIXTURE.name,
        );
        expect(screen.getByText('€3.49')).toBeDefined();
        expect(screen.getByText('New')).toBeDefined();
      });
    });
  });

  describe('having a product without a label', () => {
    describe('when called', () => {
      beforeAll(() => {
        const { label: _label, ...productWithoutLabel }: Product =
          PRODUCT_FIXTURE;

        render(<ProductCard product={productWithoutLabel} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render no label', () => {
        expect(screen.queryByText('Bestseller')).toBeNull();
      });
    });
  });
});
