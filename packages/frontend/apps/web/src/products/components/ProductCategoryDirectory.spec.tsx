import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ProductCategoryForm.tsx'), () => ({
  ProductCategoryForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductDeletionButton.tsx'), () => ({
  ProductDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteProductCategory.ts'), () => ({
  deleteProductCategory: vitest.fn(),
}));

import { type ProductCategory } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { deleteProductCategory } from '../actions/deleteProductCategory.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { ProductCategoryDirectory } from './ProductCategoryDirectory.tsx';
import { ProductCategoryForm } from './ProductCategoryForm.tsx';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';

describe(ProductCategoryDirectory, () => {
  describe('having no categories', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryDirectory
            administration={{ categories: [], taxClasses: [] }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first category', () => {
        expect(
          screen.getByText(
            'This store has no categories yet. Create the first one.',
          ),
        ).toBeDefined();
      });
    });
  });

  describe('having a tree of categories', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryDirectory
            administration={{
              categories: [
                ProductCategoryFixtures.any,
                ProductCategoryFixtures.withParentCategoryIdAny,
                {
                  ...ProductCategoryFixtures.withParentCategoryIdSweaters,
                  isActive: false,
                  isInternal: true,
                },
              ],
              taxClasses: [TaxClassFixtures.any],
            }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should indent each category under its parent', () => {
        expect(
          screen
            .getAllByRole('listitem')
            .map((item: HTMLElement): string => item.style.paddingInlineStart),
        ).toStrictEqual(['0rem', '1.5rem', '3rem']);
        expect(screen.getByText('sweaters · under Clothing')).toBeDefined();
        expect(
          screen.getByText('wool-sweaters · under Sweaters'),
        ).toBeDefined();
      });

      it('should show which categories are inactive and internal', () => {
        expect(screen.getAllByText('Active')).toHaveLength(2);
        expect(screen.getAllByText('Inactive')).toHaveLength(1);
        expect(screen.getAllByText('Internal')).toHaveLength(1);
      });

      it('should not offer a category itself or its descendants as its parent', () => {
        expect(
          (ProductCategoryForm as Mock).mock.calls.map(
            ([props]: { parentChoices: { label: string }[] }[]):
              | string[]
              | undefined =>
              props?.parentChoices.map(
                ({ label }: { label: string }): string => label,
              ),
          ),
        ).toStrictEqual([
          [],
          ['Clothing'],
          ['Clothing', 'Clothing / Sweaters'],
          [
            'Clothing',
            'Clothing / Sweaters',
            'Clothing / Sweaters / Wool sweaters',
          ],
        ]);
      });

      it('should give each category a deletion button', () => {
        expect(
          (ProductDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteProductCategory,
          fields: {
            productCategoryId: ProductCategoryFixtures.any.id,
            storeId: StoreFixtures.any.id,
          },
          itemName: 'Clothing',
          prompt:
            'Delete “Clothing”? Its products no longer get the tax class “Books” through it.',
        });
      });

      it('should show the tax class of each category, and where it is inherited from', () => {
        expect(
          screen
            .getAllByText(/^Tax class/u)
            .map((badge: HTMLElement): string | null => badge.textContent),
        ).toStrictEqual([
          'Tax class: Books',
          'Tax class: Books, inherited from Clothing',
          'Tax class: Books, inherited from Clothing',
        ]);
      });

      it('should warn before the deletion of a category that inherits its tax class', () => {
        expect(
          (ProductDeletionButton as Mock).mock.calls[1]?.[0],
        ).toStrictEqual(
          expect.objectContaining({
            prompt:
              'Delete “Sweaters”? Its products no longer get the tax class “Books” through it.',
          }),
        );
      });

      it('should offer every tax class in each form', () => {
        expect(
          (ProductCategoryForm as Mock).mock.calls.map(
            ([props]: { taxClasses: unknown }[]): unknown => props?.taxClasses,
          ),
        ).toStrictEqual([
          [TaxClassFixtures.any],
          [TaxClassFixtures.any],
          [TaxClassFixtures.any],
          [TaxClassFixtures.any],
        ]);
      });
    });
  });

  describe.each<[string, ProductCategory]>([
    [
      'a category without a tax class',
      {
        ...ProductCategoryFixtures.any,
        effectiveTaxClass: null,
        taxClassId: null,
      },
    ],
    [
      'a category with a tax class that was deleted',
      ProductCategoryFixtures.any,
    ],
  ])('having %s', (_: string, categoryFixture: ProductCategory) => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryDirectory
            administration={{ categories: [categoryFixture], taxClasses: [] }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should not show a tax class', () => {
        expect(screen.queryByText(/^Tax class/u)).toBeNull();
      });

      it('should not mention tax before the deletion', () => {
        expect(
          (ProductDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual(
          expect.objectContaining({ prompt: 'Delete “Clothing”?' }),
        );
      });
    });
  });
});
