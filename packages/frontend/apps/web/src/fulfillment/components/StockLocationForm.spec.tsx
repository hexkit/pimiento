import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createStockLocation.ts'), () => ({
  createStockLocation: vitest.fn(),
}));
vitest.mock(import('../actions/updateStockLocation.ts'), () => ({
  updateStockLocation: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createStockLocation } from '../actions/createStockLocation.ts';
import { updateStockLocation } from '../actions/updateStockLocation.ts';
import { StockLocationFixtures } from '../fixtures/StockLocationFixtures.ts';
import { StockLocationForm } from './StockLocationForm.tsx';

const NAME_LABEL: string = 'Stock location name';

function readSubmittedFields(
  actionMock: Mock<(previousState: never, formData: FormData) => unknown>,
): [string, FormDataEntryValue][] {
  return [...(actionMock.mock.calls[0]?.[1] ?? [])];
}

async function createAnyStockLocation(): Promise<void> {
  render(<StockLocationForm storeId={StoreFixtures.any.id} />);

  await userEvent.type(screen.getByLabelText(NAME_LABEL), 'Bilbao warehouse');
  await userEvent.type(
    screen.getByRole('combobox', { name: 'Country' }),
    'Spain{Enter}',
  );
  await userEvent.type(
    screen.getByRole('combobox', { name: 'Region' }),
    'Bizkaia{Enter}',
  );
  await userEvent.type(
    screen.getByLabelText('Address'),
    'Muelle de Uribitarte 1',
  );
  await userEvent.click(
    screen.getByRole('button', { name: 'Create stock location' }),
  );
}

describe(StockLocationForm, () => {
  describe('having no stock location', () => {
    describe('when submitted, and createStockLocation() resolves a failure', () => {
      beforeAll(async () => {
        (
          createStockLocation as Mock<typeof createStockLocation>
        ).mockResolvedValueOnce({
          failureCode: 'store-not-found',
          savedCount: 0,
          savedName: undefined,
        });

        await createAnyStockLocation();
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call createStockLocation() with the fields', () => {
        expect(
          readSubmittedFields(
            createStockLocation as Mock<typeof createStockLocation>,
          ),
        ).toStrictEqual([
          ['storeId', StoreFixtures.any.id],
          ['name', 'Bilbao warehouse'],
          ['countryCode', 'ES'],
          ['provinceCode', 'BI'],
          ['address1', 'Muelle de Uribitarte 1'],
          ['address2', ''],
          ['city', ''],
          ['postalCode', ''],
          ['company', ''],
          ['phone', ''],
        ]);
      });

      it('should render the failure and keep the fields', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'That store no longer exists.',
        );
        expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
          'Bilbao warehouse',
        );
      });
    });

    describe('when submitted, and createStockLocation() resolves a success', () => {
      beforeAll(async () => {
        (
          createStockLocation as Mock<typeof createStockLocation>
        ).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Bilbao warehouse',
        });

        await createAnyStockLocation();
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should confirm the creation and clear the fields', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'Created “Bilbao warehouse”.',
        );
        expect(screen.getByLabelText<HTMLInputElement>(NAME_LABEL).value).toBe(
          '',
        );
        expect(screen.queryByRole('combobox', { name: 'Region' })).toBeNull();
      });
    });
  });

  describe('having a stock location', () => {
    describe('when submitted, and updateStockLocation() resolves a success', () => {
      beforeAll(async () => {
        (
          updateStockLocation as Mock<typeof updateStockLocation>
        ).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: StockLocationFixtures.any.name,
        });

        render(
          <StockLocationForm
            stockLocation={StockLocationFixtures.any}
            storeId={StoreFixtures.any.id}
          />,
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'Save stock location' }),
        );
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call updateStockLocation() with the current fields', () => {
        expect(
          readSubmittedFields(
            updateStockLocation as Mock<typeof updateStockLocation>,
          ),
        ).toStrictEqual([
          ['stockLocationId', StockLocationFixtures.any.id],
          ['storeId', StoreFixtures.any.id],
          ['name', StockLocationFixtures.any.name],
          ['countryCode', 'ES'],
          ['provinceCode', 'BI'],
          ['address1', 'Muelle de Uribitarte 1'],
          ['address2', ''],
          ['city', 'Bilbao'],
          ['postalCode', '48001'],
          ['company', ''],
          ['phone', ''],
        ]);
      });

      it('should confirm the update', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `Saved “${StockLocationFixtures.any.name}”.`,
        );
      });
    });
  });
});
