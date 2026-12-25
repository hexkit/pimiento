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

import { type Product, type ProductVariantPage } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductVariantFixtures } from '../fixtures/ProductVariantFixtures.ts';
import { ProductVariantCreationPanel } from './ProductVariantCreationPanel.tsx';
import { ProductVariantForm } from './ProductVariantForm.tsx';

const EMPTY_PAGE_FIXTURE: ProductVariantPage = {
  items: [],
  page: 1,
  pageSize: 20,
};

describe(ProductVariantCreationPanel, () => {
  describe('having a product without options that has a variant', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductVariantCreationPanel
            currencies={[]}
            product={ProductFixtures.withNoOptionalFields}
            productOptions={[]}
            variantPage={ProductVariantFixtures.anyPage}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should explain why there is no form', () => {
        expect(screen.getByRole('status').textContent).toContain(
          'only one variant',
        );
        expect(ProductVariantForm).not.toHaveBeenCalled();
      });
    });
  });

  describe.each<[string, Product, ProductVariantPage]>([
    [
      'a product without options and variants',
      ProductFixtures.withNoOptionalFields,
      EMPTY_PAGE_FIXTURE,
    ],
    [
      'a product with options and variants',
      ProductFixtures.any,
      ProductVariantFixtures.anyPage,
    ],
  ])(
    'having %s',
    (
      _: string,
      productFixture: Product,
      variantPageFixture: ProductVariantPage,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductVariantCreationPanel
              currencies={[]}
              product={productFixture}
              productOptions={[]}
              variantPage={variantPageFixture}
            />,
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should render ProductVariantForm without a variant', () => {
          expect((ProductVariantForm as Mock).mock.calls[0]?.[0]).toStrictEqual(
            { currencies: [], product: productFixture, productOptions: [] },
          );
        });
      });
    },
  );
});
