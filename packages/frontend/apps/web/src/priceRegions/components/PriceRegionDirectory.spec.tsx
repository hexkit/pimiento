import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./PriceRegionCreationPanel.tsx'), () => ({
  PriceRegionCreationPanel: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./PriceRegionDeletionButton.tsx'), () => ({
  PriceRegionDeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./PriceRegionForm.tsx'), () => ({
  PriceRegionForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen, within } from '@testing-library/react';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.ts';
import { PriceRegionCreationPanel } from './PriceRegionCreationPanel.tsx';
import { PriceRegionDeletionButton } from './PriceRegionDeletionButton.tsx';
import { PriceRegionDirectory } from './PriceRegionDirectory.tsx';
import { PriceRegionForm } from './PriceRegionForm.tsx';

const PRICE_REGIONS_PATH: string = `/admin/stores/${StoreFixtures.any.id}/price-regions`;

describe(PriceRegionDirectory, () => {
  describe('having a first page without price regions', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceRegionDirectory
            currencies={[CurrencyFixtures.any]}
            priceRegionPage={{ items: [], page: 1, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should invite to create the first price region', () => {
        expect(
          screen.getByText(
            'This store has no price regions yet. Create the first one.',
          ),
        ).toBeDefined();
      });

      it('should render no page navigation', () => {
        expect(screen.queryByRole('navigation')).toBeNull();
      });

      it('should pass the currencies and the store id to the creation panel', () => {
        expect(
          (PriceRegionCreationPanel as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          currencies: [CurrencyFixtures.any],
          storeId: StoreFixtures.any.id,
        });
      });
    });
  });

  describe('having a later, full page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceRegionDirectory
            currencies={[CurrencyFixtures.withCodeEur]}
            priceRegionPage={{
              items: [
                PriceRegionFixtures.any,
                PriceRegionFixtures.withoutTaxInPrices,
              ],
              page: 2,
              pageSize: 2,
            }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the name, the currency and the countries of each price region', () => {
        expect(screen.getByText(PriceRegionFixtures.any.name)).toBeDefined();
        expect(screen.getByText(/^EUR/)).toBeDefined();
        expect(
          within(
            screen.getByRole('list', {
              name: `Countries of ${PriceRegionFixtures.any.name}`,
            }),
          )
            .getAllByRole('listitem')
            .map((item: HTMLElement): string | null => item.textContent),
        ).toStrictEqual(['Spain', 'France']);
      });

      it('should show whether the prices of each price region include taxes', () => {
        expect(screen.getByText('EUR · Prices include taxes')).toBeDefined();
        expect(
          screen.getByText('USD · Taxes are added to the prices'),
        ).toBeDefined();
      });

      it('should give each price region a deletion button and an edit form', () => {
        expect(
          (PriceRegionDeletionButton as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({ priceRegion: PriceRegionFixtures.any });
        expect((PriceRegionForm as Mock).mock.calls[0]?.[0]).toStrictEqual({
          currencies: [CurrencyFixtures.withCodeEur],
          priceRegion: PriceRegionFixtures.any,
          storeId: StoreFixtures.any.id,
        });
      });

      it('should link to the previous and the next page', () => {
        expect(
          screen.getByRole('link', { name: 'Previous' }).getAttribute('href'),
        ).toBe(`${PRICE_REGIONS_PATH}?page=1`);
        expect(
          screen.getByRole('link', { name: 'Next' }).getAttribute('href'),
        ).toBe(`${PRICE_REGIONS_PATH}?page=3`);
      });
    });
  });

  describe('having a later, empty page', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceRegionDirectory
            currencies={[]}
            priceRegionPage={{ items: [], page: 3, pageSize: 20 }}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say there are no more price regions', () => {
        expect(
          screen.getByText('There are no more price regions.'),
        ).toBeDefined();
        expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
      });
    });
  });
});
