import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./FulfillmentSetCreationPanel.tsx'), () => ({
  FulfillmentSetCreationPanel: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteFulfillmentSet.ts'), () => ({
  deleteFulfillmentSet: vitest.fn(),
}));
vitest.mock(import('./FulfillmentDeletionButton.tsx'), () => ({
  FulfillmentDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./FulfillmentSetNameSearch.tsx'), () => ({
  FulfillmentSetNameSearch: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { deleteFulfillmentSet } from '../actions/deleteFulfillmentSet.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { FulfillmentSetCreationPanel } from './FulfillmentSetCreationPanel.tsx';
import { FulfillmentSetDirectory } from './FulfillmentSetDirectory.tsx';
import { FulfillmentSetNameSearch } from './FulfillmentSetNameSearch.tsx';

const FULFILLMENT_SETS_PATH: string = `/admin/stores/${StoreFixtures.any.id}/fulfillment-sets`;

describe(FulfillmentSetDirectory, () => {
  describe('having a first page without fulfillment sets', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <FulfillmentSetDirectory
            fulfillmentSetPage={{ items: [], page: 1, pageSize: 20 }}
            stockLocations={[StockLocationFixtures.any]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first fulfillment set', () => {
        expect(
          screen.getByText(
            'This store has no fulfillment sets yet. Create the first one.',
          ),
        ).toBeDefined();
      });

      it('should render no page navigation', () => {
        expect(screen.queryByRole('navigation')).toBeNull();
      });

      it('should pass the store id to the search, and the stock locations too to the creation panel', () => {
        expect(
          (FulfillmentSetNameSearch as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({ storeId: StoreFixtures.any.id });
        expect(
          (FulfillmentSetCreationPanel as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          stockLocations: [StockLocationFixtures.any],
          storeId: StoreFixtures.any.id,
        });
      });
    });
  });

  describe('having a later, full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <FulfillmentSetDirectory
            fulfillmentSetPage={{
              items: [FulfillmentSetFixtures.any],
              page: 2,
              pageSize: 1,
            }}
            stockLocations={[StockLocationFixtures.any]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link each fulfillment set to its page', () => {
        expect(
          screen
            .getByRole('link', {
              name: new RegExp(FulfillmentSetFixtures.any.name),
            })
            .getAttribute('href'),
        ).toBe(`${FULFILLMENT_SETS_PATH}/${FulfillmentSetFixtures.any.id}`);
      });

      it('should give each fulfillment set a deletion button', () => {
        expect(
          (FulfillmentDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteFulfillmentSet,
          fields: {
            fulfillmentSetId: FulfillmentSetFixtures.any.id,
            storeId: FulfillmentSetFixtures.any.storeId,
          },
          itemName: FulfillmentSetFixtures.any.name,
          prompt: `Delete “${FulfillmentSetFixtures.any.name}” with its service zones, areas and shipping options?`,
        });
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${FULFILLMENT_SETS_PATH}?page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${FULFILLMENT_SETS_PATH}?page=3`);
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <FulfillmentSetDirectory
            fulfillmentSetPage={{ items: [], page: 3, pageSize: 20 }}
            stockLocations={[StockLocationFixtures.any]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more fulfillment sets', () => {
        expect(
          screen.getByText('There are no more fulfillment sets.'),
        ).toBeDefined();
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });
});
