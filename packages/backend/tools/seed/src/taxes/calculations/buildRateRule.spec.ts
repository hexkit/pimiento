import { beforeAll, describe, expect, it } from 'vitest';

import { TaxPlace, type TaxTreatment } from '@pimiento/backend-tax-grpc';

import { type SeedTaxCondition } from '../models/SeedTaxCondition.js';
import { buildRateRule } from './buildRateRule.js';

function buildFlatTreatment(basisPoints: bigint): TaxTreatment {
  return {
    treatment: {
      $case: 'taxed',
      taxed: {
        formula: {
          $case: 'percentage',
          percentage: {
            rate: { $case: 'flat', flat: { decimals: 4, value: basisPoints } },
            rateIncludesItself: false,
          },
        },
      },
    },
  };
}

describe(buildRateRule, () => {
  describe('having a rate without restrictions', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildRateRule({ description: 'general rate', percentage: 21 });
      });

      it('should return a tax rule for any line', () => {
        expect(result).toStrictEqual({
          classNames: [],
          conditions: [],
          name: '21%, general rate',
          requirementNames: [],
          treatment: buildFlatTreatment(2_100n),
        });
      });
    });
  });

  describe('having a rate with decimals and restrictions', () => {
    let conditionFixture: SeedTaxCondition;

    beforeAll(() => {
      conditionFixture = {
        isInZone: true,
        place: TaxPlace.TAX_PLACE_ORIGIN,
        zoneName: 'Mainland',
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildRateRule({
          classNames: ['Cigarettes'],
          conditions: [conditionFixture],
          description: 'tobacco',
          percentage: 1.75,
          requirementNames: ['Retailer'],
        });
      });

      it('should return a tax rule with the restrictions', () => {
        expect(result).toStrictEqual({
          classNames: ['Cigarettes'],
          conditions: [conditionFixture],
          name: '1.75%, tobacco',
          requirementNames: ['Retailer'],
          treatment: buildFlatTreatment(175n),
        });
      });
    });
  });
});
