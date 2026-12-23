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
vitest.mock(import('../actions/searchFulfillmentSetsByName.ts'), () => ({
  searchFulfillmentSetsByName: vitest.fn(),
}));

import { type FulfillmentSet } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { searchFulfillmentSetsByName } from '../actions/searchFulfillmentSetsByName.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { FulfillmentSetNameSearch } from './FulfillmentSetNameSearch.tsx';

interface LiveSearchFieldPropsFixture {
  describeNoMatch: (text: string) => string;
  readItemKey: (fulfillmentSet: FulfillmentSet) => string;
  renderItem: (fulfillmentSet: FulfillmentSet) => React.JSX.Element;
  search: (text: string) => Promise<unknown>;
}

describe(FulfillmentSetNameSearch, () => {
  let props: LiveSearchFieldPropsFixture;

  beforeAll(() => {
    (LiveSearchField as Mock).mockReturnValueOnce(<div />);

    render(<FulfillmentSetNameSearch storeId={StoreFixtures.any.id} />);

    props = (LiveSearchField as Mock).mock
      .calls[0]?.[0] as LiveSearchFieldPropsFixture;

    cleanup();
  });

  afterAll(() => {
    vitest.clearAllMocks();
  });

  describe('when called', () => {
    it('should key fulfillment sets by id and describe an empty search', () => {
      expect(props.readItemKey(FulfillmentSetFixtures.any)).toBe(
        FulfillmentSetFixtures.any.id,
      );
      expect(props.describeNoMatch('nothing')).toBe(
        'No fulfillment set of this store has a name containing “nothing”.',
      );
    });
  });

  describe('when the search is called', () => {
    beforeAll(async () => {
      await props.search('Home');
    });

    it('should call searchFulfillmentSetsByName() with the store id and the text', () => {
      expect(searchFulfillmentSetsByName).toHaveBeenCalledExactlyOnceWith(
        StoreFixtures.any.id,
        'Home',
      );
    });
  });

  describe('when a fulfillment set is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(FulfillmentSetFixtures.any));
    });

    afterAll(() => {
      cleanup();
    });

    it('should link its name to the fulfillment set page', () => {
      expect(
        screen
          .getByRole('link', { name: FulfillmentSetFixtures.any.name })
          .getAttribute('href'),
      ).toBe(
        `/admin/stores/${FulfillmentSetFixtures.any.storeId}/fulfillment-sets/${FulfillmentSetFixtures.any.id}`,
      );
    });
  });
});
