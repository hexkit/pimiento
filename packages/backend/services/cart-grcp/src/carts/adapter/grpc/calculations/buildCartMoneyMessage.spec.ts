import { beforeAll, describe, expect, it } from 'vitest';

import { buildCartMoneyMessage } from './buildCartMoneyMessage.js';

describe(buildCartMoneyMessage, () => {
  describe('having no amount', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartMoneyMessage(null, { code: 'eur', decimalDigits: 2 });
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having no currency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartMoneyMessage({ decimals: 2, value: 1050n }, null);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having an amount and a currency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCartMoneyMessage(
          { decimals: 2, value: 1050n },
          { code: 'eur', decimalDigits: 2 },
        );
      });

      it('should return the message', () => {
        expect(result).toStrictEqual({
          currencyCode: 'eur',
          decimals: 2,
          value: 1050n,
        });
      });
    });
  });
});
