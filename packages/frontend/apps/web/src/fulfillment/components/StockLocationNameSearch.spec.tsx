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
vitest.mock(import('../actions/searchStockLocationsByName.ts'), () => ({
  searchStockLocationsByName: vitest.fn(),
}));

import { type StockLocation } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { searchStockLocationsByName } from '../actions/searchStockLocationsByName.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { StockLocationNameSearch } from './StockLocationNameSearch.tsx';

interface LiveSearchFieldPropsFixture {
  describeNoMatch: (text: string) => string;
  readItemKey: (stockLocation: StockLocation) => string;
  renderItem: (stockLocation: StockLocation) => React.JSX.Element;
  search: (text: string) => Promise<unknown>;
}

describe(StockLocationNameSearch, () => {
  let props: LiveSearchFieldPropsFixture;

  beforeAll(() => {
    (LiveSearchField as Mock).mockReturnValueOnce(<div />);

    render(<StockLocationNameSearch storeId={StoreFixtures.any.id} />);

    props = (LiveSearchField as Mock).mock
      .calls[0]?.[0] as LiveSearchFieldPropsFixture;

    cleanup();
  });

  afterAll(() => {
    vitest.clearAllMocks();
  });

  describe('when called', () => {
    it('should key stock locations by id and describe an empty search', () => {
      expect(props.readItemKey(StockLocationFixtures.any)).toBe(
        StockLocationFixtures.any.id,
      );
      expect(props.describeNoMatch('nothing')).toBe(
        'No stock location of this store has a name containing “nothing”.',
      );
    });
  });

  describe('when the search is called', () => {
    beforeAll(async () => {
      await props.search('Home');
    });

    it('should call searchStockLocationsByName() with the store id and the text', () => {
      expect(searchStockLocationsByName).toHaveBeenCalledExactlyOnceWith(
        StoreFixtures.any.id,
        'Home',
      );
    });
  });

  describe('when a stock location is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(StockLocationFixtures.any));
    });

    afterAll(() => {
      cleanup();
    });

    it('should link its name to the stock location page', () => {
      expect(
        screen
          .getByRole('link', { name: StockLocationFixtures.any.name })
          .getAttribute('href'),
      ).toBe(
        `/admin/stores/${StockLocationFixtures.any.storeId}/stock-locations/${StockLocationFixtures.any.id}`,
      );
    });
  });
});
