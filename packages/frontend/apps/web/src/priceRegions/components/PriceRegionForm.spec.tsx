import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/createPriceRegion.ts'), () => ({
  createPriceRegion: vitest.fn(),
}));
vitest.mock(import('../actions/updatePriceRegion.ts'), () => ({
  updatePriceRegion: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { createPriceRegion } from '../actions/createPriceRegion.ts';
import { updatePriceRegion } from '../actions/updatePriceRegion.ts';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.ts';
import { PriceRegionForm } from './PriceRegionForm.tsx';

function readSubmittedFields(
  actionMock: Mock<(previousState: never, formData: FormData) => unknown>,
): [string, FormDataEntryValue][] {
  return [...(actionMock.mock.calls[0]?.[1] ?? [])];
}

async function createAnyPriceRegion(): Promise<void> {
  render(
    <PriceRegionForm
      currencies={CurrencyFixtures.anyList.currencies}
      storeId={StoreFixtures.any.id}
    />,
  );

  await userEvent.type(screen.getByLabelText('Price region name'), 'Iberia');
  await userEvent.selectOptions(screen.getByLabelText('Currency'), 'usd');
  await userEvent.type(
    screen.getByRole('combobox', { name: 'Countries' }),
    'Spain{Enter}',
  );
  await userEvent.click(
    screen.getByRole('button', { name: 'Create price region' }),
  );
}

describe(PriceRegionForm, () => {
  describe('having no price region', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceRegionForm
            currencies={CurrencyFixtures.anyList.currencies}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should propose prices that include taxes, and say what that means', () => {
        expect(
          screen.getByRole<HTMLInputElement>('checkbox', {
            description:
              'Then shoppers pay the prices as written. Otherwise, the checkout adds the taxes to them.',
            name: 'The prices include taxes',
          }).checked,
        ).toBe(true);
      });
    });

    describe('when submitted, and createPriceRegion() resolves a failure', () => {
      beforeAll(async () => {
        (
          createPriceRegion as Mock<typeof createPriceRegion>
        ).mockResolvedValueOnce({
          failureCode: 'currency-not-found',
          savedCount: 0,
          savedName: undefined,
        });

        await createAnyPriceRegion();
        await screen.findByRole('alert');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call createPriceRegion() with the fields', () => {
        expect(
          readSubmittedFields(
            createPriceRegion as Mock<typeof createPriceRegion>,
          ),
        ).toStrictEqual([
          ['storeId', StoreFixtures.any.id],
          ['name', 'Iberia'],
          ['currencyCode', 'usd'],
          ['countryCodes', 'ES'],
          ['pricesIncludeTax', 'true'],
        ]);
      });

      it('should render the failure and keep the fields', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'That currency no longer exists.',
        );
        expect(
          screen.getByLabelText<HTMLInputElement>('Price region name').value,
        ).toBe('Iberia');
        expect(screen.getByLabelText<HTMLSelectElement>('Currency').value).toBe(
          'usd',
        );
        expect(
          screen.getByRole('button', { name: 'Remove Spain' }),
        ).toBeDefined();
      });
    });

    describe('when submitted, and createPriceRegion() resolves a success', () => {
      beforeAll(async () => {
        (
          createPriceRegion as Mock<typeof createPriceRegion>
        ).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: 'Iberia',
        });

        await createAnyPriceRegion();
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should confirm the creation and clear the fields', () => {
        expect(screen.getByRole('status').textContent).toBe(
          'Created “Iberia”.',
        );
        expect(
          screen.getByLabelText<HTMLInputElement>('Price region name').value,
        ).toBe('');
        expect(screen.getByLabelText<HTMLSelectElement>('Currency').value).toBe(
          'eur',
        );
        expect(
          screen.queryByRole('button', { name: 'Remove Spain' }),
        ).toBeNull();
      });
    });
  });

  describe('having a price region', () => {
    describe('when submitted, and updatePriceRegion() resolves a success', () => {
      beforeAll(async () => {
        (
          updatePriceRegion as Mock<typeof updatePriceRegion>
        ).mockResolvedValueOnce({
          failureCode: undefined,
          savedCount: 1,
          savedName: PriceRegionFixtures.any.name,
        });

        render(
          <PriceRegionForm
            currencies={CurrencyFixtures.anyList.currencies}
            priceRegion={PriceRegionFixtures.any}
            storeId={StoreFixtures.any.id}
          />,
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'Save price region' }),
        );
        await screen.findByRole('status');
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call updatePriceRegion() with the current fields', () => {
        expect(
          readSubmittedFields(
            updatePriceRegion as Mock<typeof updatePriceRegion>,
          ),
        ).toStrictEqual([
          ['storeId', StoreFixtures.any.id],
          ['priceRegionId', PriceRegionFixtures.any.id],
          ['name', PriceRegionFixtures.any.name],
          ['currencyCode', PriceRegionFixtures.any.currencyCode],
          ['countryCodes', 'ES'],
          ['countryCodes', 'FR'],
          ['pricesIncludeTax', 'true'],
        ]);
      });

      it('should confirm the update', () => {
        expect(screen.getByRole('status').textContent).toBe(
          `Saved “${PriceRegionFixtures.any.name}”.`,
        );
      });
    });

    describe('when called, and its prices do not include taxes', () => {
      beforeAll(() => {
        render(
          <PriceRegionForm
            currencies={CurrencyFixtures.anyList.currencies}
            priceRegion={PriceRegionFixtures.withoutTaxInPrices}
            storeId={StoreFixtures.any.id}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should not check that they do', () => {
        expect(
          screen.getByRole<HTMLInputElement>('checkbox', {
            name: 'The prices include taxes',
          }).checked,
        ).toBe(false);
      });
    });
  });
});
