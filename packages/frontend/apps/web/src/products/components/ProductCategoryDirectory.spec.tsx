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

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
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
            categories={[]}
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
            categories={[
              ProductCategoryFixtures.any,
              ProductCategoryFixtures.withParentCategoryIdAny,
              {
                ...ProductCategoryFixtures.withParentCategoryIdSweaters,
                isActive: false,
                isInternal: true,
              },
            ]}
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
          prompt: 'Delete “Clothing”?',
        });
      });
    });
  });
});
