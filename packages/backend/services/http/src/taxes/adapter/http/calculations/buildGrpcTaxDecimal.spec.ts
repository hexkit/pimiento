import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcTaxDecimal } from './buildGrpcTaxDecimal.js';

describe(buildGrpcTaxDecimal, () => {
  describe('having a decimal', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxDecimal({ decimals: 2, value: 21 });
      });

      it('should return the value as a bigint', () => {
        expect(result).toStrictEqual({ decimals: 2, value: 21n });
      });
    });
  });
});
