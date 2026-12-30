import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/addProductRelation.ts'), () => ({
  addProductRelation: vitest.fn(),
}));
vitest.mock(import('../actions/searchProductRelationsByText.ts'), () => ({
  searchProductRelationsByText: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { searchProductRelationsByText } from '../actions/searchProductRelationsByText.ts';
import { ProductRelationFixtures } from '../fixtures/ProductRelationFixtures.ts';
import { type ProductRelationPage } from '../models/ProductRelation.ts';
import { ProductRelationSearch } from './ProductRelationSearch.tsx';

const searchMock: Mock<typeof searchProductRelationsByText> =
  searchProductRelationsByText as Mock<typeof searchProductRelationsByText>;

function arrangePage(page: ProductRelationPage): void {
  searchMock.mockResolvedValueOnce({ isSuccess: true, value: page });
}

function renderSearch(): void {
  render(
    <ProductRelationSearch
      kind="category"
      productId="product-id"
      relatedIds={[ProductRelationFixtures.anyCategory.id]}
      storeId="store-id"
    />,
  );
}

describe(ProductRelationSearch, () => {
  describe('when called, and the store has categories', () => {
    beforeAll(async () => {
      arrangePage({
        items: [
          ProductRelationFixtures.anyCategory,
          ProductRelationFixtures.withParentCategory,
        ],
        page: 1,
        pageSize: 10,
      });

      renderSearch();
      await screen.findByRole('list', { name: 'Matching categories' });
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should list the first page of the store', () => {
      expect(searchMock).toHaveBeenCalledExactlyOnceWith(
        'store-id',
        'category',
        undefined,
        1,
      );
    });

    it('should offer to add only what the product does not have', () => {
      expect(screen.queryByRole('button', { name: 'Add Clothing' })).toBeNull();
      expect(screen.getByText('Added')).toBeDefined();
      expect(
        screen.getByRole('button', { name: 'Add Clothing / Sweaters' }),
      ).toBeDefined();
    });
  });
});
