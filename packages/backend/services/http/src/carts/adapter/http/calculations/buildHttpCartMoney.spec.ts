import { beforeAll, describe, expect, it } from 'vitest';

import { buildHttpCartMoney } from './buildHttpCartMoney.js';

describe(buildHttpCartMoney, () => {
  describe('having no money', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCartMoney(undefined);
      });

      it('should return null', () => {
        expect(result).toBeNull();
      });
    });
  });

  describe('having money', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpCartMoney({
          currencyCode: 'eur',
          decimals: 2,
          value: 2100n,
        });
      });

      it('should return its value as a number', () => {
        expect(result).toStrictEqual({
          currencyCode: 'eur',
          decimals: 2,
          value: 2100,
        });
      });
    });
  });
});
