import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxCondition } from '@pimiento/backend-http';

import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { describeTaxCondition } from './describeTaxCondition.ts';

describe(describeTaxCondition, () => {
  describe.each<[string, TaxCondition, string]>([
    ['a buyer kind', TaxConditionFixtures.buyerKind, 'the buyer is a business'],
    [
      'a place',
      TaxConditionFixtures.place,
      'the address it is sent from is in Spain without Las Palmas',
    ],
    [
      'a negated place',
      TaxConditionFixtures.placeNegated,
      'the buyer is not in Spain without Las Palmas',
    ],
    [
      'the same place',
      TaxConditionFixtures.samePlace,
      'the store and the delivery address are in the same province',
    ],
    [
      'different countries',
      TaxConditionFixtures.samePlaceNegated,
      'the address it is sent from and the buyer are in different countries',
    ],
    [
      'different provinces',
      {
        firstPlace: 'seller',
        isNegated: true,
        level: 'province',
        secondPlace: 'buyer',
        type: 'same-place',
      },
      'the store and the buyer are in different provinces',
    ],
    [
      'supply kinds',
      TaxConditionFixtures.supplyKind,
      'it is delivered or supplied at a distance',
    ],
    [
      'an order amount',
      TaxConditionFixtures.orderAmount,
      'the order is under 150.00 EUR',
    ],
    [
      'an unknown detail',
      TaxConditionFixtures.attributePresence,
      '“tax_detail” of the buyer is not known',
    ],
    [
      'a known detail of the item',
      {
        key: 'purchase_cost',
        subject: 'line',
        test: { isPresent: true, type: 'presence' },
        type: 'attribute',
      },
      '“purchase_cost” of the item is known',
    ],
    [
      'a detail with a flag',
      TaxConditionFixtures.attributeFlag,
      '“tax_detail” of the buyer is no',
    ],
    [
      'a detail with a true flag',
      {
        key: 'reused',
        subject: 'line',
        test: { flag: true, type: 'flag' },
        type: 'attribute',
      },
      '“reused” of the item is yes',
    ],
    [
      'a detail with a number',
      TaxConditionFixtures.attributeNumber,
      '“tax_detail” of the buyer is 5.0 or more and under 8',
    ],
    [
      'a detail with texts',
      TaxConditionFixtures.attributeText,
      '“tax_detail” of the buyer is not “farmer” or “ small business ”',
    ],
    [
      'a detail with a text',
      {
        key: 'scheme',
        subject: 'buyer',
        test: { isNegated: false, type: 'text', values: ['farmer'] },
        type: 'attribute',
      },
      '“scheme” of the buyer is “farmer”',
    ],
  ])('having %s', (_: string, inputFixture: TaxCondition, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeTaxCondition(inputFixture, [TaxZoneFixtures.any]);
      });

      it('should describe the condition', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
