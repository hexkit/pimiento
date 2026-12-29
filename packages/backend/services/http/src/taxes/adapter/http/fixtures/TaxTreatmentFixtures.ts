import {
  type TaxTreatment as HttpTaxTreatment,
  type TaxTreatmentCreation,
} from '@pimiento/backend-http';
import {
  TaxBracketMode,
  UntaxedCategory,
  type TaxTreatment,
} from '@pimiento/backend-tax-grpc';

export class TaxTreatmentFixtures {
  public static get every(): [
    string,
    HttpTaxTreatment & TaxTreatmentCreation,
    TaxTreatment,
  ][] {
    return [
      [
        'a flat rate',
        {
          formula: {
            baseMultiplier: null,
            deductionAttributeKey: null,
            rate: { rate: { decimals: 2, value: 21 }, type: 'flat' },
            rateIncludesItself: false,
            type: 'percentage',
          },
          type: 'taxed',
        },
        {
          treatment: {
            $case: 'taxed',
            taxed: {
              formula: {
                $case: 'percentage',
                percentage: {
                  baseMultiplier: undefined,
                  deductionAttributeKey: undefined,
                  rate: { $case: 'flat', flat: { decimals: 2, value: 21n } },
                  rateIncludesItself: false,
                },
              },
            },
          },
        },
      ],
      [
        'brackets with a base multiplier and a deduction',
        {
          formula: {
            baseMultiplier: { decimals: 1, value: 5 },
            deductionAttributeKey: 'cost',
            rate: {
              brackets: [
                {
                  from: { decimals: 0, value: 0 },
                  rate: { decimals: 2, value: 4 },
                },
              ],
              currencyCode: 'usd',
              mode: 'slice',
              type: 'brackets',
            },
            rateIncludesItself: true,
            type: 'percentage',
          },
          type: 'taxed',
        },
        {
          treatment: {
            $case: 'taxed',
            taxed: {
              formula: {
                $case: 'percentage',
                percentage: {
                  baseMultiplier: { decimals: 1, value: 5n },
                  deductionAttributeKey: 'cost',
                  rate: {
                    $case: 'brackets',
                    brackets: {
                      currencyCode: 'usd',
                      mode: TaxBracketMode.TAX_BRACKET_MODE_SLICE,
                      values: [
                        {
                          from: { decimals: 0, value: 0n },
                          rate: { decimals: 2, value: 4n },
                        },
                      ],
                    },
                  },
                  rateIncludesItself: true,
                },
              },
            },
          },
        },
      ],
      [
        'an amount for each unit',
        {
          formula: {
            amount: { decimals: 4, value: 95896 },
            currencyCode: 'eur',
            type: 'unit',
            unitsAttributeKey: 'litres',
          },
          type: 'taxed',
        },
        {
          treatment: {
            $case: 'taxed',
            taxed: {
              formula: {
                $case: 'unit',
                unit: {
                  amount: { decimals: 4, value: 95896n },
                  currencyCode: 'eur',
                  unitsAttributeKey: 'litres',
                },
              },
            },
          },
        },
      ],
      [
        'an amount for the quantity',
        {
          formula: {
            amount: { decimals: 2, value: 5 },
            currencyCode: 'eur',
            type: 'unit',
            unitsAttributeKey: null,
          },
          type: 'taxed',
        },
        {
          treatment: {
            $case: 'taxed',
            taxed: {
              formula: {
                $case: 'unit',
                unit: {
                  amount: { decimals: 2, value: 5n },
                  currencyCode: 'eur',
                  unitsAttributeKey: undefined,
                },
              },
            },
          },
        },
      ],
      [
        'an order fee',
        {
          formula: {
            amount: { decimals: 2, value: 31 },
            currencyCode: 'usd',
            type: 'order-fee',
          },
          type: 'taxed',
        },
        {
          treatment: {
            $case: 'taxed',
            taxed: {
              formula: {
                $case: 'orderFee',
                orderFee: {
                  amount: { decimals: 2, value: 31n },
                  currencyCode: 'usd',
                },
              },
            },
          },
        },
      ],
      [
        'an untaxed treatment with a reason',
        {
          category: 'intra-community',
          reason: 'Exempt',
          reasonCode: 'VATEX-EU-IC',
          type: 'untaxed',
        },
        {
          treatment: {
            $case: 'untaxed',
            untaxed: {
              category: UntaxedCategory.UNTAXED_CATEGORY_INTRA_COMMUNITY,
              reason: 'Exempt',
              reasonCode: 'VATEX-EU-IC',
            },
          },
        },
      ],
      [
        'an untaxed treatment without a reason',
        {
          category: 'out-of-scope',
          reason: null,
          reasonCode: null,
          type: 'untaxed',
        },
        {
          treatment: {
            $case: 'untaxed',
            untaxed: {
              category: UntaxedCategory.UNTAXED_CATEGORY_OUT_OF_SCOPE,
              reason: undefined,
              reasonCode: undefined,
            },
          },
        },
      ],
      [
        'a treatment that follows the items',
        { type: 'follow-items' },
        { treatment: { $case: 'followItems', followItems: {} } },
      ],
    ];
  }
}
