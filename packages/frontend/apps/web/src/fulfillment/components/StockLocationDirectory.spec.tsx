import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./StockLocationForm.tsx'), () => ({
  StockLocationForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('../actions/deleteStockLocation.ts'), () => ({
  deleteStockLocation: vitest.fn(),
}));
vitest.mock(import('./FulfillmentDeletionButton.tsx'), () => ({
  FulfillmentDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./StockLocationNameSearch.tsx'), () => ({
  StockLocationNameSearch: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { deleteStockLocation } from '../actions/deleteStockLocation.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';
import { StockLocationDirectory } from './StockLocationDirectory.tsx';
import { StockLocationForm } from './StockLocationForm.tsx';
import { StockLocationNameSearch } from './StockLocationNameSearch.tsx';

const STOCK_LOCATIONS_PATH: string = `/admin/stores/${StoreFixtures.any.id}/stock-locations`;

describe(StockLocationDirectory, () => {
  describe('having a first page without stock locations', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StockLocationDirectory
            stockLocationPage={{ items: [], page: 1, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first stock location', () => {
        expect(
          screen.getByText(
            'This store has no stock locations yet. Create the first one.',
          ),
        ).toBeDefined();
      });

      it('should render no page navigation', () => {
        expect(screen.queryByRole('navigation')).toBeNull();
      });

      it('should pass the store id to the search and the creation form', () => {
        expect(
          (StockLocationNameSearch as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({ storeId: StoreFixtures.any.id });
        expect((StockLocationForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          storeId: StoreFixtures.any.id,
        });
      });
    });
  });

  describe('having a later, full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StockLocationDirectory
            stockLocationPage={{
              items: [StockLocationFixtures.any],
              page: 2,
              pageSize: 1,
            }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should link each stock location to its page', () => {
        expect(
          screen
            .getByRole('link', {
              name: new RegExp(StockLocationFixtures.any.name),
            })
            .getAttribute('href'),
        ).toBe(`${STOCK_LOCATIONS_PATH}/${StockLocationFixtures.any.id}`);
      });

      it('should show the address of each stock location', () => {
        expect(
          screen.getByText(
            'Muelle de Uribitarte 1, 48001 Bilbao, Bizkaia, Spain',
          ),
        ).toBeDefined();
      });

      it('should give each stock location a deletion button', () => {
        expect(
          (FulfillmentDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          action: deleteStockLocation,
          fields: {
            stockLocationId: StockLocationFixtures.any.id,
            storeId: StockLocationFixtures.any.storeId,
          },
          itemName: StockLocationFixtures.any.name,
          prompt: `Delete “${StockLocationFixtures.any.name}”?`,
        });
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${STOCK_LOCATIONS_PATH}?page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${STOCK_LOCATIONS_PATH}?page=3`);
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <StockLocationDirectory
            stockLocationPage={{ items: [], page: 3, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more stock locations', () => {
        expect(
          screen.getByText('There are no more stock locations.'),
        ).toBeDefined();
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });
});
