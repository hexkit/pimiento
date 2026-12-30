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
vitest.mock(import('./ProductCategorySearchForm.tsx'), () => ({
  ProductCategorySearchForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductDeletionButton.tsx'), () => ({
  ProductDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteProductCategory.ts'), () => ({
  deleteProductCategory: vitest.fn(),
}));

import {
  type ProductCategory,
  type ProductCategoryPage,
} from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { deleteProductCategory } from '../actions/deleteProductCategory.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { type ProductCategoryListFilter } from '../models/ProductCategoryListFilter.ts';
import { ProductCategoryDirectory } from './ProductCategoryDirectory.tsx';
import { ProductCategoryForm } from './ProductCategoryForm.tsx';
import { ProductCategorySearchForm } from './ProductCategorySearchForm.tsx';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';

function buildPage(
  items: ProductCategory[],
  page: number = 1,
  pageSize: number = 20,
): ProductCategoryPage {
  return { items, page, pageSize };
}

describe(ProductCategoryDirectory, () => {
  describe.each<[string, number, ProductCategoryListFilter, string]>([
    [
      'no categories',
      1,
      { parentCategoryId: undefined, searchText: undefined },
      'This store has no categories yet. Create the first one.',
    ],
    [
      'a search without matches',
      1,
      { parentCategoryId: undefined, searchText: 'hats' },
      'This store has no categories with a name containing “hats”.',
    ],
    [
      'a category without subcategories',
      1,
      { parentCategoryId: 'parent-id', searchText: undefined },
      'This category has no subcategories.',
    ],
    [
      'an empty later page',
      2,
      { parentCategoryId: undefined, searchText: 'hats' },
      'There are no more categories.',
    ],
  ])(
    'having %s',
    (
      _: string,
      pageFixture: number,
      filterFixture: ProductCategoryListFilter,
      expected: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductCategoryDirectory
              administration={{
                categoryPage: buildPage([], pageFixture),
                taxClasses: [],
              }}
              filter={filterFixture}
              storeId={StoreFixtures.any.id}
            />,
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should say why there is nothing', () => {
          expect(screen.getByText(expected)).toBeDefined();
        });
      });
    },
  );

  describe('having a search and a full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryDirectory
            administration={{
              categoryPage: buildPage([ProductCategoryFixtures.any], 2, 1),
              taxClasses: [],
            }}
            filter={{ parentCategoryId: undefined, searchText: 'clo' }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should keep the search in the links to the other pages', () => {
        expect(
          screen
            .getAllByRole('link', { name: /^(Next|Previous)/u })
            .map((link: HTMLElement): string | null =>
              link.getAttribute('href'),
            ),
        ).toStrictEqual([
          `/admin/stores/${StoreFixtures.any.id}/products/categories?search=clo&page=1`,
          `/admin/stores/${StoreFixtures.any.id}/products/categories?search=clo&page=3`,
        ]);
      });

      it('should show the search in its form', () => {
        expect(
          (ProductCategorySearchForm as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          path: `/admin/stores/${StoreFixtures.any.id}/products/categories`,
          searchText: 'clo',
        });
      });
    });
  });

  describe('having the subcategories of a category and a full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryDirectory
            administration={{
              categoryPage: buildPage(
                [ProductCategoryFixtures.withParentCategoryIdAny],
                1,
                1,
              ),
              taxClasses: [],
            }}
            filter={{
              parentCategoryId: ProductCategoryFixtures.any.id,
              searchText: undefined,
            }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link to all the categories, to the subcategories of each one, and to the next page of these', () => {
        const path: string = `/admin/stores/${StoreFixtures.any.id}/products/categories`;

        expect(
          screen
            .getAllByRole('link')
            .map((link: HTMLElement): string | null =>
              link.getAttribute('href'),
            ),
        ).toStrictEqual([
          path,
          `${path}?parent=${ProductCategoryFixtures.withParentCategoryIdAny.id}`,
          `${path}?parent=${ProductCategoryFixtures.any.id}&page=2`,
        ]);
      });
    });
  });

  describe('having categories inside others', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductCategoryDirectory
            administration={{
              categoryPage: buildPage([
                ProductCategoryFixtures.any,
                ProductCategoryFixtures.withParentCategoryIdAny,
                {
                  ...ProductCategoryFixtures.withParentCategoryIdSweaters,
                  isActive: false,
                  isInternal: true,
                },
              ]),
              taxClasses: [TaxClassFixtures.any],
            }}
            filter={{ parentCategoryId: undefined, searchText: undefined }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the path of each category', () => {
        expect(screen.getByText('Clothing')).toBeDefined();
        expect(screen.getByText('Clothing / Sweaters')).toBeDefined();
        expect(
          screen.getByText('Clothing / Sweaters / Wool sweaters'),
        ).toBeDefined();
      });

      it('should show which categories are inactive and internal', () => {
        expect(screen.getAllByText('Active')).toHaveLength(2);
        expect(screen.getAllByText('Inactive')).toHaveLength(1);
        expect(screen.getAllByText('Internal')).toHaveLength(1);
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
              'Delete “Clothing / Sweaters”? Its products no longer get the tax class “Books” through it.',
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
            administration={{
              categoryPage: buildPage([categoryFixture]),
              taxClasses: [],
            }}
            filter={{ parentCategoryId: undefined, searchText: undefined }}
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
