import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createFulfillmentSet.ts'), () => ({
  createFulfillmentSet: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createFulfillmentSet } from '../actions/createFulfillmentSet.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { FulfillmentSetCreationForm } from './FulfillmentSetCreationForm.tsx';

const NAME_LABEL: string = 'Fulfillment set name';
const STOCK_LOCATION_LABEL: string = 'Stock location';

function readSubmittedFields(
  actionMock: Mock<(previousState: never, formData: FormData) => unknown>,
): [string, FormDataEntryValue][] {
  return [...(actionMock.mock.calls[0]?.[1] ?? [])];
}

async function submitForm(): Promise<void> {
  render(
    <FulfillmentSetCreationForm
      stockLocations={[StockLocationFixtures.any, StockLocationFixtures.other]}
      storeId={StoreFixtures.any.id}
    />,
  );

  await userEvent.type(screen.getByLabelText(NAME_LABEL), 'Home delivery');
  await userEvent.selectOptions(
    screen.getByLabelText(STOCK_LOCATION_LABEL),
    StockLocationFixtures.other.id,
  );
  await userEvent.click(
    screen.getByRole('button', { name: 'Create fulfillment set' }),
  );
}

describe(FulfillmentSetCreationForm, () => {
  describe('when submitted, and createFulfillmentSet() resolves a failure', () => {
    beforeAll(async () => {
      (
        createFulfillmentSet as Mock<typeof createFulfillmentSet>
      ).mockResolvedValueOnce({
        failureCode: 'stock-location-not-found',
        savedCount: 0,
        savedName: undefined,
      });

      await submitForm();
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call createFulfillmentSet() with the store id, the name and the stock location id', () => {
      expect(
        readSubmittedFields(
          createFulfillmentSet as Mock<typeof createFulfillmentSet>,
        ),
      ).toStrictEqual([
        ['storeId', StoreFixtures.any.id],
        ['name', 'Home delivery'],
        ['stockLocationId', StockLocationFixtures.other.id],
      ]);
    });

    it('should render the failure and keep the fields', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'That stock location no longer exists.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        'Home delivery',
      );
      expect(
        screen.getByLabelText<HTMLSelectElement>(STOCK_LOCATION_LABEL).value,
      ).toBe(StockLocationFixtures.other.id);
    });
  });

  describe('when submitted, and createFulfillmentSet() resolves a success', () => {
    beforeAll(async () => {
      (
        createFulfillmentSet as Mock<typeof createFulfillmentSet>
      ).mockResolvedValueOnce({
        failureCode: undefined,
        savedCount: 1,
        savedName: 'Home delivery',
      });

      await submitForm();
      await screen.findByRole('status');
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should confirm the creation and clear the name', () => {
      expect(screen.getByRole('status').textContent).toBe(
        'Created “Home delivery”.',
      );
      expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
        '',
      );
    });
  });
});
