import { type SeedTaxRate } from '../models/SeedTaxRate.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';

const BASIS_POINT_DECIMALS: number = 4;
const BASIS_POINTS_PER_PERCENT: number = 100;

export function buildRateRule({
  classNames = [],
  conditions = [],
  description,
  percentage,
  requirementNames = [],
}: SeedTaxRate): SeedTaxRule {
  return {
    classNames,
    conditions,
    name: `${percentage.toString()}%, ${description}`,
    requirementNames,
    treatment: {
      treatment: {
        $case: 'taxed',
        taxed: {
          formula: {
            $case: 'percentage',
            percentage: {
              rate: {
                $case: 'flat',
                flat: {
                  decimals: BASIS_POINT_DECIMALS,
                  value: BigInt(
                    Math.round(percentage * BASIS_POINTS_PER_PERCENT),
                  ),
                },
              },
              rateIncludesItself: false,
            },
          },
        },
      },
    },
  };
}
