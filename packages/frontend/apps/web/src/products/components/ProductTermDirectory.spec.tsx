import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ProductTermForm.tsx'), () => ({
  ProductTermForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductTermSearchForm.tsx'), () => ({
  ProductTermSearchForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductDeletionButton.tsx'), () => ({
  ProductDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteProductTerm.ts'), () => ({
  deleteProductTerm: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { deleteProductTerm } from '../actions/deleteProductTerm.ts';
import { ProductTermFixtures } from '../fixtures/ProductTermFixtures.ts';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductTermDirectory } from './ProductTermDirectory.tsx';
import { ProductTermSearchForm } from './ProductTermSearchForm.tsx';

describe(ProductTermDirectory, () => {
  describe('having a first page without types', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductTermDirectory
            kind="type"
            productTermPage={{ items: [], page: 1, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
            valueLike={undefined}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first type', () => {
        expect(
          screen.getByText(
            'This store has no types yet. Create the first one.',
          ),
        ).toBeDefined();
      });

      it('should name the sections after types', () => {
        expect(
          screen
            .getAllByRole('heading')
            .map((heading: HTMLElement): string | null => heading.textContent),
        ).toStrictEqual(['Types', 'Search types', 'New type']);
      });
    });
  });

  describe('having a search without matches', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductTermDirectory
            kind="tag"
            productTermPage={{ items: [], page: 1, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
            valueLike={'win'}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say so', () => {
        expect(
          screen.getByText('No tag of this store has a name containing “win”.'),
        ).toBeDefined();
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductTermDirectory
            kind="tag"
            productTermPage={{ items: [], page: 2, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
            valueLike={undefined}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more tags', () => {
        expect(screen.getByText('There are no more tags.')).toBeDefined();
      });
    });
  });

  describe('having a later, full page of a search', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ProductTermDirectory
            kind="tag"
            productTermPage={{
              items: [ProductTermFixtures.anyTag],
              page: 2,
              pageSize: 1,
            }}
            storeId={StoreFixtures.any.id}
            valueLike={'win'}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render each tag with a deletion button', () => {
        expect(screen.getByText('Winter')).toBeDefined();
        expect(
          (ProductDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteProductTerm,
          fields: {
            kind: 'tag',
            productTermId: ProductTermFixtures.anyTag.id,
            storeId: StoreFixtures.any.id,
          },
          itemName: 'Winter',
          prompt: 'Delete “Winter”?',
        });
      });

      it('should pass the search to the search form', () => {
        expect(
          (ProductTermSearchForm as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          kind: 'tag',
          path: `/admin/stores/${StoreFixtures.any.id}/products/tags`,
          valueLike: 'win',
        });
      });

      it('should keep the search in the page links', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(
          `/admin/stores/${StoreFixtures.any.id}/products/tags?valueLike=win&page=1`,
        );
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(
          `/admin/stores/${StoreFixtures.any.id}/products/tags?valueLike=win&page=3`,
        );
      });
    });
  });
});
