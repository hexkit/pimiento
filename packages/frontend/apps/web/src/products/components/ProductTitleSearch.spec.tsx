import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../common/components/LiveSearchField.tsx'), () => ({
  LiveSearchField: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(import('../actions/searchProductsByTitle.ts'), () => ({
  searchProductsByTitle: vitest.fn(),
}));

import { type Product } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { searchProductsByTitle } from '../actions/searchProductsByTitle.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductTitleSearch } from './ProductTitleSearch.tsx';

interface LiveSearchFieldPropsFixture {
  describeNoMatch: (text: string) => string;
  readItemKey: (product: Product) => string;
  renderItem: (product: Product) => React.JSX.Element;
  search: (text: string) => Promise<unknown>;
}

describe(ProductTitleSearch, () => {
  let props: LiveSearchFieldPropsFixture;

  beforeAll(() => {
    (LiveSearchField as Mock).mockReturnValueOnce(<div />);

    render(<ProductTitleSearch storeId={StoreFixtures.any.id} />);

    props = (LiveSearchField as Mock).mock
      .calls[0]?.[0] as LiveSearchFieldPropsFixture;

    cleanup();
  });

  afterAll(() => {
    vitest.clearAllMocks();
  });

  describe('when called', () => {
    it('should key products by id and describe an empty search', () => {
      expect(props.readItemKey(ProductFixtures.any)).toBe(
        ProductFixtures.any.id,
      );
      expect(props.describeNoMatch('nothing')).toBe(
        'No product of this store has a title containing “nothing”.',
      );
    });
  });

  describe('when the search is called', () => {
    beforeAll(async () => {
      await props.search('Home');
    });

    it('should call searchProductsByTitle() with the store id and the text', () => {
      expect(searchProductsByTitle).toHaveBeenCalledExactlyOnceWith(
        StoreFixtures.any.id,
        'Home',
      );
    });
  });

  describe('when a product is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(ProductFixtures.any));
    });

    afterAll(() => {
      cleanup();
    });

    it('should link its title to the product page', () => {
      expect(
        screen
          .getByRole('link', { name: ProductFixtures.any.title })
          .getAttribute('href'),
      ).toBe(
        `/admin/stores/${ProductFixtures.any.storeId}/products/${ProductFixtures.any.id}`,
      );
    });
  });
});
