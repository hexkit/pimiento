import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ProductVariantForm.tsx'), () => ({
  ProductVariantForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductDeletionButton.tsx'), () => ({
  ProductDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteProductVariant.ts'), () => ({
  deleteProductVariant: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { deleteProductVariant } from '../actions/deleteProductVariant.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.ts';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductVariantForm } from './ProductVariantForm.tsx';
import { ProductVariantList } from './ProductVariantList.tsx';

describe(ProductVariantList, () => {
  describe('having a first page without variants', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantList
            currencies={[]}
            pageQuery={{ categoryPage: '2' }}
            product={ProductFixtures.any}
            productOptions={[
              ProductOptionFixtures.any,
              ProductOptionFixtures.withTitleSize,
            ]}
            variantPage={{ items: [], page: 1, pageSize: 20 }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first variant', () => {
        expect(
          screen.getByText(
            'This product has no variants yet. Create the first one.',
          ),
        ).toBeDefined();
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantList
            currencies={[]}
            pageQuery={{ categoryPage: '2' }}
            product={ProductFixtures.any}
            productOptions={[
              ProductOptionFixtures.any,
              ProductOptionFixtures.withTitleSize,
            ]}
            variantPage={{ items: [], page: 2, pageSize: 20 }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more variants', () => {
        expect(screen.getByText('There are no more variants.')).toBeDefined();
      });
    });
  });

  describe('having a variant without SKU and prices', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantList
            currencies={[]}
            pageQuery={{ categoryPage: '2' }}
            product={ProductFixtures.any}
            productOptions={[
              ProductOptionFixtures.any,
              ProductOptionFixtures.withTitleSize,
            ]}
            variantPage={{
              items: [
                {
                  ...ProductVariantFixtures.any,
                  priceSet: { id: 'price-set-id', prices: [] },
                  sku: null,
                },
              ],
              page: 1,
              pageSize: 20,
            }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say so', () => {
        expect(screen.getByText('No SKU')).toBeDefined();
        expect(screen.getByText('No prices')).toBeDefined();
      });
    });
  });

  describe('having a later, full page with a variant that lacks a value', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantList
            currencies={[]}
            pageQuery={{ categoryPage: '2' }}
            product={ProductFixtures.any}
            productOptions={[
              ProductOptionFixtures.any,
              ProductOptionFixtures.withTitleSize,
            ]}
            variantPage={{
              items: [ProductVariantFixtures.any],
              page: 2,
              pageSize: 1,
            }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render its codes and prices', () => {
        expect(screen.getByText('SKU SWEATER-RED')).toBeDefined();
        expect(
          screen.getByRole('list', { name: 'Prices of Red sweater' })
            .textContent,
        ).toBe('49.99 EUR');
      });

      it('should show the option without a value', () => {
        expect(screen.getByText('Color: Red')).toBeDefined();
        expect(
          screen.getByText('Size: no value yet, edit to choose one'),
        ).toBeDefined();
      });

      it('should give each variant a deletion button', () => {
        expect(
          (ProductDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteProductVariant,
          fields: {
            productId: ProductFixtures.any.id,
            productVariantId: ProductVariantFixtures.any.id,
            storeId: ProductFixtures.any.storeId,
          },
          itemName: 'Red sweater',
          prompt: 'Delete “Red sweater” with its prices?',
        });
      });

      it('should give each variant a form', () => {
        expect((ProductVariantForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          currencies: [],
          product: ProductFixtures.any,
          productOptions: [
            ProductOptionFixtures.any,
            ProductOptionFixtures.withTitleSize,
          ],
          variant: ProductVariantFixtures.any,
        });
      });

      it('should link to the previous and the next page', () => {
        const productPath: string = `/admin/stores/${ProductFixtures.any.storeId}/products/${ProductFixtures.any.id}`;

        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${productPath}?categoryPage=2&page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${productPath}?categoryPage=2&page=3`);
      });
    });
  });
});
