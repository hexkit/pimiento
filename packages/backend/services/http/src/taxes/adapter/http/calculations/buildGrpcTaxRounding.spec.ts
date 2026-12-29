import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { buildGrpcTaxRounding } from './buildGrpcTaxRounding.js';

describe(buildGrpcTaxRounding, () => {
  describe('having a rounding', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcTaxRounding(TaxFixtures.anyHttpTax.rounding);
      });

      it('should return the rounding', () => {
        expect(result).toStrictEqual(TaxFixtures.anyTax.rounding);
      });
    });
  });
});
