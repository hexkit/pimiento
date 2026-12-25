import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ProductCreationForm.tsx'), () => ({
  ProductCreationForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductDeletionButton.tsx'), () => ({
  ProductDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductTitleSearch.tsx'), () => ({
  ProductTitleSearch: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteProduct.ts'), () => ({
  deleteProduct: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { deleteProduct } from '../actions/deleteProduct.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductDirectory } from './ProductDirectory.tsx';

describe(ProductDirectory, () => {
  describe('having a first page without products', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductDirectory
            productPage={{ items: [], page: 1, pageSize: 20 }}
            status={undefined}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first product', () => {
        expect(
          screen.getByText(
            'This store has no products yet. Create the first one.',
          ),
        ).toBeDefined();
      });
    });
  });

  describe('having a first page without products of a status', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductDirectory
            productPage={{ items: [], page: 1, pageSize: 20 }}
            status={'draft'}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say so', () => {
        expect(
          screen.getByText('This store has no products with that status.'),
        ).toBeDefined();
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductDirectory
            productPage={{ items: [], page: 2, pageSize: 20 }}
            status={undefined}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more products', () => {
        expect(screen.getByText('There are no more products.')).toBeDefined();
      });
    });
  });

  describe('having a later, full page of a status', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductDirectory
            productPage={{ items: [ProductFixtures.any], page: 2, pageSize: 1 }}
            status={'published'}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link each product to its page', () => {
        const link: HTMLElement = screen.getByRole('link', {
          name: /Wool sweater/,
        });

        expect(link.getAttribute('href')).toBe(
          `/admin/stores/${StoreFixtures.any.id}/products/${ProductFixtures.any.id}`,
        );
        expect(link.textContent).toBe('Wool sweaterwool-sweaterPublished');
      });

      it('should give each product a deletion button', () => {
        expect(
          (ProductDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteProduct,
          fields: {
            productId: ProductFixtures.any.id,
            storeId: StoreFixtures.any.id,
          },
          itemName: 'Wool sweater',
          prompt: 'Delete “Wool sweater” with its variants and their prices?',
        });
      });

      it('should keep the status in the page links', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(
          `/admin/stores/${StoreFixtures.any.id}/products?status=published&page=1`,
        );
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(
          `/admin/stores/${StoreFixtures.any.id}/products?status=published&page=3`,
        );
      });
    });
  });
});
