import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Currency } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { type Price } from '../models/Price.ts';
import { PriceFields } from './PriceFields.tsx';

const ADD_BUTTON_NAME: string = 'Add another currency';

function renderFields(
  currencies: readonly Currency[],
  prices: readonly Price[],
): void {
  render(
    <PriceFields currencies={currencies} isPriceRequired prices={prices} />,
  );
}

function readCurrencyCodes(): string[] {
  return screen
    .getAllByLabelText<HTMLSelectElement>('Currency')
    .map((select: HTMLSelectElement): string => select.value);
}

describe(PriceFields, () => {
  describe('having no prices', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderFields(CurrencyFixtures.anyList.currencies, []);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for a price in the first currency', () => {
        expect(readCurrencyCodes()).toStrictEqual(['eur']);
        expect(
          screen.getByLabelText<HTMLInputElement>('Amount in eur').value,
        ).toBe('');
      });

      it('should not let remove the only price', () => {
        expect(
          screen.getByRole<HTMLButtonElement>('button', {
            name: 'Remove the price in eur',
          }).disabled,
        ).toBe(true);
      });
    });

    describe('when another currency is added', () => {
      beforeAll(async () => {
        renderFields(CurrencyFixtures.anyList.currencies, []);

        await userEvent.type(screen.getByLabelText('Amount in eur'), '9.99');
        await userEvent.click(
          screen.getByRole('button', { name: ADD_BUTTON_NAME }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for a price in a currency without one', () => {
        expect(readCurrencyCodes()).toStrictEqual(['eur', 'usd']);
        expect(
          screen.getByLabelText<HTMLInputElement>('Amount in eur').value,
        ).toBe('9.99');
      });

      it('should not offer a currency twice', () => {
        expect(
          screen
            .getAllByLabelText<HTMLSelectElement>('Currency')
            .map((select: HTMLSelectElement): number => select.options.length),
        ).toStrictEqual([1, 1]);
        expect(
          screen.queryByRole('button', { name: ADD_BUTTON_NAME }),
        ).toBeNull();
      });
    });

    describe('when the currency is changed', () => {
      beforeAll(async () => {
        renderFields(CurrencyFixtures.anyList.currencies, []);

        await userEvent.selectOptions(screen.getByLabelText('Currency'), 'usd');
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for a price in that currency', () => {
        expect(readCurrencyCodes()).toStrictEqual(['usd']);
        expect(screen.getByLabelText('Amount in usd')).toBeDefined();
      });
    });
  });

  describe('having prices', () => {
    describe('when a price is removed', () => {
      beforeAll(async () => {
        renderFields(CurrencyFixtures.anyList.currencies, [
          { currencyCode: 'eur', decimals: 2, value: 999 },
          { currencyCode: 'usd', decimals: 2, value: 1050 },
        ]);

        await userEvent.click(
          screen.getByRole('button', { name: 'Remove the price in eur' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should keep the other price with its amount', () => {
        expect(readCurrencyCodes()).toStrictEqual(['usd']);
        expect(
          screen.getByLabelText<HTMLInputElement>('Amount in usd').value,
        ).toBe('10.50');
      });
    });
  });

  describe('having no prices, and no required price', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <PriceFields
            currencies={CurrencyFixtures.anyList.currencies}
            isPriceRequired={false}
            prices={[]}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for no price', () => {
        expect(screen.queryByLabelText('Currency')).toBeNull();
      });
    });

    describe('when a price is added and removed', () => {
      beforeAll(async () => {
        render(
          <PriceFields
            currencies={CurrencyFixtures.anyList.currencies}
            isPriceRequired={false}
            prices={[]}
          />,
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'Add a price' }),
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Remove the price in eur' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for no price', () => {
        expect(screen.queryByLabelText('Currency')).toBeNull();
        expect(
          screen.getByRole('button', { name: 'Add a price' }),
        ).toBeDefined();
      });
    });
  });
});
