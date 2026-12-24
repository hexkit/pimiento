import { beforeAll, describe, expect, it } from 'vitest';

import { buildCurrencyCreation } from './buildCurrencyCreation.js';

describe(buildCurrencyCreation, () => {
  describe('having a code longer than a symbol', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCurrencyCreation('abcdefghijklmnopabcd', 'Dollar');
      });

      it('should return a currency whose symbol is the start of the code', () => {
        expect(result).toStrictEqual({
          code: 'abcdefghijklmnopabcd',
          decimalDigits: 2,
          name: 'Dollar',
          nativeSymbol: '¤',
          symbol: 'abcdefghijklmnop',
        });
      });
    });
  });
});
