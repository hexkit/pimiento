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
vitest.mock(import('../actions/searchStoresByName.ts'), () => ({
  searchStoresByName: vitest.fn(),
}));

import { type Store } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { searchStoresByName } from '../actions/searchStoresByName.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { StoreNameSearch } from './StoreNameSearch.tsx';

interface LiveSearchFieldPropsFixture {
  describeNoMatch: (text: string) => string;
  readItemKey: (store: Store) => string;
  renderItem: (store: Store) => React.JSX.Element;
  search: unknown;
}

describe(StoreNameSearch, () => {
  let props: LiveSearchFieldPropsFixture;

  beforeAll(() => {
    (LiveSearchField as Mock).mockReturnValueOnce(<div />);

    render(<StoreNameSearch />);

    props = (LiveSearchField as Mock).mock
      .calls[0]?.[0] as LiveSearchFieldPropsFixture;

    cleanup();
  });

  afterAll(() => {
    vitest.clearAllMocks();
  });

  describe('when called', () => {
    it('should search with searchStoresByName()', () => {
      expect(props.search).toBe(searchStoresByName);
    });

    it('should key stores by id and describe an empty search', () => {
      expect(props.readItemKey(StoreFixtures.any)).toBe(StoreFixtures.any.id);
      expect(props.describeNoMatch('nothing')).toBe(
        'No store has a name containing “nothing”.',
      );
    });
  });

  describe('when a store is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(StoreFixtures.any));
    });

    afterAll(() => {
      cleanup();
    });

    it('should link the store to its page', () => {
      expect(
        screen
          .getByRole('link', { name: StoreFixtures.any.name })
          .getAttribute('href'),
      ).toBe(`/admin/stores/${StoreFixtures.any.id}`);
    });
  });
});
