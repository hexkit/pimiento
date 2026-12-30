import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/removeProductRelation.ts'), () => ({
  removeProductRelation: vitest.fn(),
}));
vitest.mock(import('./ProductRelationPicker.tsx'), () => ({
  ProductRelationPicker: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductRelationFixtures } from '../fixtures/ProductRelationFixtures.ts';
import { type ProductRelationKind } from '../models/ProductRelation.ts';
import { ProductRelationList } from './ProductRelationList.tsx';
import { ProductRelationPicker } from './ProductRelationPicker.tsx';

describe(ProductRelationList, () => {
  describe('having a full page of categories', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductRelationList
            kind="category"
            pageQuery={{ page: '4' }}
            product={ProductFixtures.any}
            relationPage={{
              items: [ProductRelationFixtures.withParentCategory],
              page: 1,
              pageSize: 1,
            }}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should offer to remove each category', () => {
        expect(screen.getByText('Clothing / Sweaters')).toBeDefined();
        expect(
          screen.getByRole('button', { name: 'Remove Clothing / Sweaters' }),
        ).toBeDefined();
      });

      it('should link to the next page and keep the page of the other lists', () => {
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(
          `/admin/stores/${ProductFixtures.any.storeId}/products/${ProductFixtures.any.id}?page=4&categoryPage=2`,
        );
      });
    });
  });

  describe.each<[ProductRelationKind, number, string, readonly string[]]>([
    [
      'category',
      1,
      'This product has no categories yet.',
      ProductFixtures.any.categoryIds,
    ],
    ['tag', 1, 'This product has no tags yet.', ProductFixtures.any.tagIds],
    ['tag', 2, 'There are no more tags.', ProductFixtures.any.tagIds],
  ])(
    'having an empty %s page %i',
    (
      kindFixture: ProductRelationKind,
      pageFixture: number,
      expectedText: string,
      expectedRelatedIds: readonly string[],
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(
            <ProductRelationList
              kind={kindFixture}
              pageQuery={{}}
              product={ProductFixtures.any}
              relationPage={{ items: [], page: pageFixture, pageSize: 10 }}
            />,
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should say so', () => {
          expect(screen.getByText(expectedText)).toBeDefined();
        });

        it('should tell the picker what the product has', () => {
          expect(
            (ProductRelationPicker as Mock).mock.calls[0]?.[0],
          ).toStrictEqual({
            kind: kindFixture,
            productId: ProductFixtures.any.id,
            relatedIds: expectedRelatedIds,
            storeId: ProductFixtures.any.storeId,
          });
        });
      });
    },
  );
});
