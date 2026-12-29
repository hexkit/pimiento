import {
  type TaxCondition as HttpTaxCondition,
  type TaxConditionCreation,
} from '@pimiento/backend-http';
import {
  TaxAttributeSubject,
  TaxBuyerKind,
  TaxPlace,
  TaxPlaceLevel,
  TaxSupplyKind,
  type TaxCondition,
} from '@pimiento/backend-tax-grpc';

export class TaxConditionFixtures {
  public static get every(): [
    string,
    HttpTaxCondition & TaxConditionCreation,
    TaxCondition,
  ][] {
    return [
      [
        'a flag of the line',
        {
          key: 'reused',
          subject: 'line',
          test: { flag: true, type: 'flag' },
          type: 'attribute',
        },
        {
          condition: {
            $case: 'attribute',
            attribute: {
              key: 'reused',
              subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
              test: { $case: 'flag', flag: true },
            },
          },
        },
      ],
      [
        'a number of the buyer with a start',
        {
          key: 'age',
          subject: 'buyer',
          test: {
            range: { from: { decimals: 0, value: 18 }, to: null },
            type: 'number',
          },
          type: 'attribute',
        },
        {
          condition: {
            $case: 'attribute',
            attribute: {
              key: 'age',
              subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_BUYER,
              test: {
                $case: 'number',
                number: { from: { decimals: 0, value: 18n }, to: undefined },
              },
            },
          },
        },
      ],
      [
        'a missing attribute',
        {
          key: 'cost',
          subject: 'line',
          test: { isPresent: false, type: 'presence' },
          type: 'attribute',
        },
        {
          condition: {
            $case: 'attribute',
            attribute: {
              key: 'cost',
              subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
              test: { $case: 'present', present: false },
            },
          },
        },
      ],
      [
        'a text',
        {
          key: 'scheme',
          subject: 'buyer',
          test: { isNegated: true, type: 'text', values: ['a', 'b'] },
          type: 'attribute',
        },
        {
          condition: {
            $case: 'attribute',
            attribute: {
              key: 'scheme',
              subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_BUYER,
              test: {
                $case: 'text',
                text: { negated: true, values: ['a', 'b'] },
              },
            },
          },
        },
      ],
      [
        'the kind of the buyer',
        { buyerKind: 'consumer', type: 'buyer-kind' },
        {
          condition: {
            $case: 'buyerKind',
            buyerKind: { kind: TaxBuyerKind.TAX_BUYER_KIND_CONSUMER },
          },
        },
      ],
      [
        'the amount of the order with an end',
        {
          currencyCode: 'eur',
          range: { from: null, to: { decimals: 2, value: 15000 } },
          type: 'order-amount',
        },
        {
          condition: {
            $case: 'orderAmount',
            orderAmount: {
              currencyCode: 'eur',
              range: { from: undefined, to: { decimals: 2, value: 15000n } },
            },
          },
        },
      ],
      [
        'a place',
        {
          isNegated: true,
          place: 'seller',
          taxZoneIds: ['zone'],
          type: 'place',
        },
        {
          condition: {
            $case: 'place',
            place: {
              negated: true,
              place: TaxPlace.TAX_PLACE_SELLER,
              taxZoneIds: ['zone'],
            },
          },
        },
      ],
      [
        'two places',
        {
          firstPlace: 'origin',
          isNegated: false,
          level: 'province',
          secondPlace: 'buyer',
          type: 'same-place',
        },
        {
          condition: {
            $case: 'samePlace',
            samePlace: {
              first: TaxPlace.TAX_PLACE_ORIGIN,
              level: TaxPlaceLevel.TAX_PLACE_LEVEL_PROVINCE,
              negated: false,
              second: TaxPlace.TAX_PLACE_BUYER,
            },
          },
        },
      ],
      [
        'the kinds of supply',
        { supplyKinds: ['delivery', 'on-site', 'remote'], type: 'supply-kind' },
        {
          condition: {
            $case: 'supplyKind',
            supplyKind: {
              kinds: [
                TaxSupplyKind.TAX_SUPPLY_KIND_DELIVERY,
                TaxSupplyKind.TAX_SUPPLY_KIND_ON_SITE,
                TaxSupplyKind.TAX_SUPPLY_KIND_REMOTE,
              ],
            },
          },
        },
      ],
    ];
  }
}
