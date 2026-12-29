import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxCondition } from '@pimiento/backend-http';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { buildNewTaxCondition } from './buildNewTaxCondition.ts';

describe(buildNewTaxCondition, () => {
  describe.each<[string, TaxCondition['type'], TaxCondition]>([
    [
      'an attribute',
      'attribute',
      {
        key: '',
        subject: 'line',
        test: { isPresent: true, type: 'presence' },
        type: 'attribute',
      },
    ],
    [
      'a buyer kind',
      'buyer-kind',
      { buyerKind: 'business', type: 'buyer-kind' },
    ],
    [
      'an order amount',
      'order-amount',
      {
        currencyCode: CurrencyFixtures.any.code,
        range: { from: null, to: null },
        type: 'order-amount',
      },
    ],
    [
      'a place',
      'place',
      { isNegated: false, place: 'destination', taxZoneIds: [], type: 'place' },
    ],
    [
      'the same place',
      'same-place',
      {
        firstPlace: 'seller',
        isNegated: false,
        level: 'country',
        secondPlace: 'destination',
        type: 'same-place',
      },
    ],
    ['a supply kind', 'supply-kind', { supplyKinds: [], type: 'supply-kind' }],
  ])(
    'having %s',
    (_: string, inputFixture: TaxCondition['type'], expected: TaxCondition) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildNewTaxCondition(inputFixture, [CurrencyFixtures.any]);
        });

        it('should return the condition', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
