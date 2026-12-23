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
vitest.mock(import('../actions/searchShippingProfilesByName.ts'), () => ({
  searchShippingProfilesByName: vitest.fn(),
}));

import { type ShippingProfile } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { searchShippingProfilesByName } from '../actions/searchShippingProfilesByName.ts';
import { ShippingProfileFixtures } from '../fixtures/ShippingProfileFixtures.ts';
import { ShippingProfileNameSearch } from './ShippingProfileNameSearch.tsx';

interface LiveSearchFieldPropsFixture {
  describeNoMatch: (text: string) => string;
  readItemKey: (shippingProfile: ShippingProfile) => string;
  renderItem: (shippingProfile: ShippingProfile) => React.JSX.Element;
  search: (text: string) => Promise<unknown>;
}

describe(ShippingProfileNameSearch, () => {
  let props: LiveSearchFieldPropsFixture;

  beforeAll(() => {
    (LiveSearchField as Mock).mockReturnValueOnce(<div />);

    render(<ShippingProfileNameSearch storeId={StoreFixtures.any.id} />);

    props = (LiveSearchField as Mock).mock
      .calls[0]?.[0] as LiveSearchFieldPropsFixture;

    cleanup();
  });

  afterAll(() => {
    vitest.clearAllMocks();
  });

  describe('when called', () => {
    it('should key shipping profiles by id and describe an empty search', () => {
      expect(props.readItemKey(ShippingProfileFixtures.any)).toBe(
        ShippingProfileFixtures.any.id,
      );
      expect(props.describeNoMatch('nothing')).toBe(
        'No shipping profile of this store has a name containing “nothing”.',
      );
    });
  });

  describe('when the search is called', () => {
    beforeAll(async () => {
      await props.search('Home');
    });

    it('should call searchShippingProfilesByName() with the store id and the text', () => {
      expect(searchShippingProfilesByName).toHaveBeenCalledExactlyOnceWith(
        StoreFixtures.any.id,
        'Home',
      );
    });
  });

  describe('when a shipping profile is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(ShippingProfileFixtures.any));
    });

    afterAll(() => {
      cleanup();
    });

    it('should link its name to the shipping profile page', () => {
      expect(
        screen
          .getByRole('link', { name: ShippingProfileFixtures.any.name })
          .getAttribute('href'),
      ).toBe(
        `/admin/stores/${ShippingProfileFixtures.any.storeId}/shipping-profiles/${ShippingProfileFixtures.any.id}`,
      );
    });
  });
});
