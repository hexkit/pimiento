import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./FulfillmentSetCreationForm.tsx'), () => ({
  FulfillmentSetCreationForm: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { FulfillmentSetCreationForm } from './FulfillmentSetCreationForm.tsx';
import { FulfillmentSetCreationPanel } from './FulfillmentSetCreationPanel.tsx';

describe(FulfillmentSetCreationPanel, () => {
  describe('having no stock locations', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <FulfillmentSetCreationPanel
            stockLocations={[]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say that one is needed first and link to where to create it', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'The goods of a fulfillment set leave from a stock location. Create a stock location first.',
        );
        expect(screen.getByRole('link').getAttribute('href')).toBe(
          `/admin/stores/${StoreFixtures.any.id}/stock-locations`,
        );
      });

      it('should not render the form', () => {
        expect(FulfillmentSetCreationForm).not.toHaveBeenCalled();
      });
    });
  });

  describe('having stock locations', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <FulfillmentSetCreationPanel
            stockLocations={[StockLocationFixtures.any]}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the form', () => {
        expect(
          (FulfillmentSetCreationForm as Mock).mock.calls[0]?.[0],
        ).toStrictEqual({
          stockLocations: [StockLocationFixtures.any],
          storeId: StoreFixtures.any.id,
        });
      });
    });
  });
});
