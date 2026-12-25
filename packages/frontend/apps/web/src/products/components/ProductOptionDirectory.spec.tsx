import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ProductOptionForm.tsx'), () => ({
  ProductOptionForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductDeletionButton.tsx'), () => ({
  ProductDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteProductOption.ts'), () => ({
  deleteProductOption: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { deleteProductOption } from '../actions/deleteProductOption.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductOptionDirectory } from './ProductOptionDirectory.tsx';
import { ProductOptionForm } from './ProductOptionForm.tsx';

describe(ProductOptionDirectory, () => {
  describe('having a first page without options', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOptionDirectory
            productOptionPage={{ items: [], page: 1, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first option', () => {
        expect(
          screen.getByText(
            'This store has no options yet. Create the first one.',
          ),
        ).toBeDefined();
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOptionDirectory
            productOptionPage={{ items: [], page: 2, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more options', () => {
        expect(screen.getByText('There are no more options.')).toBeDefined();
      });
    });
  });

  describe('having a later, full page with a shared and an exclusive option', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductOptionDirectory
            productOptionPage={{
              items: [
                ProductOptionFixtures.any,
                ProductOptionFixtures.withIsExclusiveTrue,
              ],
              page: 2,
              pageSize: 2,
            }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the values of each option', () => {
        expect(
          screen.getByRole('list', { name: 'Values of Color' }).textContent,
        ).toBe('RedBlue');
      });

      it('should mark only the exclusive option', () => {
        expect(screen.getAllByText('Only one product')).toHaveLength(1);
      });

      it('should give each option a deletion button', () => {
        expect(
          (ProductDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteProductOption,
          fields: {
            productOptionId: ProductOptionFixtures.any.id,
            storeId: StoreFixtures.any.id,
          },
          itemName: 'Color',
          prompt: 'Delete “Color” with its values?',
        });
      });

      it('should render a form for each option and one to create', () => {
        expect(
          (ProductOptionForm as Mock).mock.calls.map(
            ([props]: unknown[]): unknown => props,
          ),
        ).toStrictEqual([
          {
            productOption: ProductOptionFixtures.any,
            storeId: StoreFixtures.any.id,
          },
          {
            productOption: ProductOptionFixtures.withIsExclusiveTrue,
            storeId: StoreFixtures.any.id,
          },
          { storeId: StoreFixtures.any.id },
        ]);
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`/admin/stores/${StoreFixtures.any.id}/products/options?page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`/admin/stores/${StoreFixtures.any.id}/products/options?page=3`);
      });
    });
  });
});
