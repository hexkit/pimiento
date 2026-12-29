import { type TaxRuleCreation } from '@pimiento/backend-http';

const PERCENTAGE_DECIMALS: number = 2;

export function buildPercentageTaxRuleCreation(
  name: string,
  rank: number,
  percentage: number,
  taxClassIds: string[],
  taxRequirementIds: string[],
): TaxRuleCreation {
  return {
    match: { conditions: [], taxClassIds, taxRequirementIds },
    name,
    rank,
    treatment: {
      formula: {
        baseMultiplier: null,
        deductionAttributeKey: null,
        rate: {
          rate: { decimals: PERCENTAGE_DECIMALS, value: percentage },
          type: 'flat',
        },
        rateIncludesItself: false,
        type: 'percentage',
      },
      type: 'taxed',
    },
    validity: { from: null, to: null },
  };
}
