import { beforeAll, describe, expect, it } from 'vitest';

import { CurrencyFixtures } from '../fixtures/CurrencyFixtures.ts';
import { readCurrencyUpdate } from './readCurrencyUpdate.ts';

describe(readCurrencyUpdate, () => {
  describe('having fields with surrounding spaces', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        const formData: FormData = new FormData();

        formData.set(
          'decimalDigits',
          String(CurrencyFixtures.any.decimalDigits),
        );
        formData.set('name', ` ${CurrencyFixtures.any.name} `);
        formData.set('nativeSymbol', ` ${CurrencyFixtures.any.nativeSymbol} `);
        formData.set('symbol', ` ${CurrencyFixtures.any.symbol} `);

        result = readCurrencyUpdate(formData);
      });

      it('should return the trimmed fields', () => {
        expect(result).toStrictEqual({
          decimalDigits: CurrencyFixtures.any.decimalDigits,
          name: CurrencyFixtures.any.name,
          nativeSymbol: CurrencyFixtures.any.nativeSymbol,
          symbol: CurrencyFixtures.any.symbol,
        });
      });
    });
  });
});
