import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/changeFulfillmentSetStockLocation.ts'), () => ({
  changeFulfillmentSetStockLocation: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { changeFulfillmentSetStockLocation } from '../actions/changeFulfillmentSetStockLocation.ts';
import { FulfillmentSetFixtures } from '../fixtures/FulfillmentSetFixtures.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { FulfillmentSetStockLocationForm } from './FulfillmentSetStockLocationForm.tsx';

function readSubmittedFields(
  actionMock: Mock<(previousState: never, formData: FormData) => unknown>,
): [string, FormDataEntryValue][] {
  return [...(actionMock.mock.calls[0]?.[1] ?? [])];
}

describe(FulfillmentSetStockLocationForm, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <FulfillmentSetStockLocationForm
          fulfillmentSet={FulfillmentSetFixtures.any}
          stockLocations={[
            StockLocationFixtures.other,
            StockLocationFixtures.any,
          ]}
        />,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should choose the stock location of the fulfillment set', () => {
      expect(
        screen.getByLabelText<HTMLSelectElement>('Stock location').value,
      ).toBe(FulfillmentSetFixtures.any.stockLocationId);
    });
  });

  describe('when submitted, and changeFulfillmentSetStockLocation() resolves a success', () => {
    beforeAll(async () => {
      (
        changeFulfillmentSetStockLocation as Mock<
          typeof changeFulfillmentSetStockLocation
        >
      ).mockResolvedValueOnce({
        failureCode: undefined,
        savedCount: 1,
        savedName: FulfillmentSetFixtures.any.name,
      });

      render(
        <FulfillmentSetStockLocationForm
          fulfillmentSet={FulfillmentSetFixtures.any}
          stockLocations={[
            StockLocationFixtures.any,
            StockLocationFixtures.other,
          ]}
        />,
      );

      await userEvent.selectOptions(
        screen.getByLabelText('Stock location'),
        StockLocationFixtures.other.id,
      );
      await userEvent.click(
        screen.getByRole('button', { name: 'Change stock location' }),
      );
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call changeFulfillmentSetStockLocation() with the chosen stock location', () => {
      expect(
        readSubmittedFields(
          changeFulfillmentSetStockLocation as Mock<
            typeof changeFulfillmentSetStockLocation
          >,
        ),
      ).toStrictEqual([
        ['fulfillmentSetId', FulfillmentSetFixtures.any.id],
        ['storeId', FulfillmentSetFixtures.any.storeId],
        ['stockLocationId', StockLocationFixtures.other.id],
      ]);
    });

    it('should confirm the change', () => {
      expect(screen.getByRole('status').textContent).toBe(
        `Saved “${FulfillmentSetFixtures.any.name}”.`,
      );
    });
  });
});
