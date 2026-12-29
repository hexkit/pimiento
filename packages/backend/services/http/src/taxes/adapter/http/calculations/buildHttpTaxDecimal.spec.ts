import { beforeAll, describe, expect, it } from 'vitest';

import { buildHttpTaxDecimal } from './buildHttpTaxDecimal.js';

describe(buildHttpTaxDecimal, () => {
  describe('having a decimal', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpTaxDecimal({ decimals: 2, value: 21n });
      });

      it('should return the value as a number', () => {
        expect(result).toStrictEqual({ decimals: 2, value: 21 });
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpTaxDecimal(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered without a decimal'),
        );
      });
    });
  });
});
