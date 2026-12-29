import { type TaxConditionCreation } from '@pimiento/backend-http';

export function buildEveryTaxCondition(
  taxZoneId: string,
  currencyCode: string,
): TaxConditionCreation[] {
  return [
    { buyerKind: 'business', type: 'buyer-kind' },
    { supplyKinds: ['delivery', 'remote'], type: 'supply-kind' },
    {
      isNegated: true,
      place: 'origin',
      taxZoneIds: [taxZoneId],
      type: 'place',
    },
    {
      firstPlace: 'seller',
      isNegated: false,
      level: 'province',
      secondPlace: 'destination',
      type: 'same-place',
    },
    {
      currencyCode,
      range: { from: null, to: { decimals: 2, value: 15000 } },
      type: 'order-amount',
    },
    {
      key: 'purchase_cost',
      subject: 'line',
      test: { isPresent: true, type: 'presence' },
      type: 'attribute',
    },
    {
      key: 'reused',
      subject: 'line',
      test: { flag: false, type: 'flag' },
      type: 'attribute',
    },
    {
      key: 'sugar_grams',
      subject: 'line',
      test: {
        range: {
          from: { decimals: 1, value: 50 },
          to: { decimals: 0, value: 8 },
        },
        type: 'number',
      },
      type: 'attribute',
    },
    {
      key: 'tax_scheme',
      subject: 'buyer',
      test: { isNegated: true, type: 'text', values: ['farmer', 'small'] },
      type: 'attribute',
    },
  ];
}
