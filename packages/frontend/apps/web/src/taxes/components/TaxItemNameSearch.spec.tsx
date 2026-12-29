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
vitest.mock(import('../actions/searchTaxItemsByName.ts'), () => ({
  searchTaxItemsByName: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { searchTaxItemsByName } from '../actions/searchTaxItemsByName.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { TaxItemNameSearch } from './TaxItemNameSearch.tsx';

interface LiveSearchFieldPropsFixture {
  describeNoMatch: (text: string) => string;
  readItemKey: (item: TaxItem) => string;
  renderItem: (item: TaxItem) => React.JSX.Element;
  search: (text: string) => Promise<unknown>;
}

describe(TaxItemNameSearch, () => {
  let props: LiveSearchFieldPropsFixture;

  beforeAll(() => {
    (LiveSearchField as Mock).mockReturnValueOnce(<div />);

    render(<TaxItemNameSearch kind="taxZone" storeId={StoreFixtures.any.id} />);

    props = (LiveSearchField as Mock).mock
      .calls[0]?.[0] as LiveSearchFieldPropsFixture;

    cleanup();
  });

  afterAll(() => {
    vitest.clearAllMocks();
  });

  describe('when called', () => {
    it('should key tax zones by id and describe an empty search', () => {
      expect(props.readItemKey(TaxZoneFixtures.any)).toBe(
        TaxZoneFixtures.any.id,
      );
      expect(props.describeNoMatch('nothing')).toBe(
        'No tax zone of this store has a name containing “nothing”.',
      );
    });
  });

  describe('when the search is called', () => {
    beforeAll(async () => {
      await props.search('Home');
    });

    it('should call searchTaxItemsByName() with the store id and the text', () => {
      expect(searchTaxItemsByName).toHaveBeenCalledExactlyOnceWith(
        StoreFixtures.any.id,
        'taxZone',
        'Home',
      );
    });
  });

  describe('when a tax zone is rendered', () => {
    beforeAll(() => {
      render(props.renderItem(TaxZoneFixtures.any));
    });

    afterAll(() => {
      cleanup();
    });

    it('should link its name to the tax zone page', () => {
      expect(
        screen
          .getByRole('link', { name: TaxZoneFixtures.any.name })
          .getAttribute('href'),
      ).toBe(
        `/admin/stores/${TaxZoneFixtures.any.storeId}/taxes/zones/${TaxZoneFixtures.any.id}`,
      );
    });
  });
});
