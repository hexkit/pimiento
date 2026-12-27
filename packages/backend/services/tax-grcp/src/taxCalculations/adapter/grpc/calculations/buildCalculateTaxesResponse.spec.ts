import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxCalculation } from '@pimiento/backend-tax-application';

import { TaxCalculationGrpcFixtures } from '../fixtures/TaxCalculationGrpcFixtures.js';
import { buildCalculateTaxesResponse } from './buildCalculateTaxesResponse.js';

describe(buildCalculateTaxesResponse, () => {
  describe.each<[string, TaxCalculation, unknown]>([
    [
      'totals',
      TaxCalculationGrpcFixtures.calculation,
      TaxCalculationGrpcFixtures.response,
    ],
    [
      'no totals',
      { lines: [], taxRequirements: [], totals: null },
      { lines: [], taxRequirements: [], totals: undefined },
    ],
  ])(
    'having %s',
    (_: string, calculationFixture: TaxCalculation, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCalculateTaxesResponse(calculationFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
