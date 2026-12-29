import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxConditionCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxCondition } from './readTaxCondition.ts';

describe(readTaxCondition, () => {
  describe.each<[string, FormData, TaxConditionCreation | undefined]>([
    [
      'an attribute',
      FormDataFixtures.withFields([
        ['c.type', 'attribute'],
        ['c.subject', 'line'],
        ['c.key', ' cost '],
        ['c.test.type', 'presence'],
        ['c.test.isPresent', 'true'],
      ]),
      {
        key: 'cost',
        subject: 'line',
        test: { isPresent: true, type: 'presence' },
        type: 'attribute',
      },
    ],
    [
      'an attribute without a subject',
      FormDataFixtures.withFields([
        ['c.type', 'attribute'],
        ['c.test.type', 'presence'],
      ]),
      undefined,
    ],
    [
      'an attribute without a test',
      FormDataFixtures.withFields([
        ['c.type', 'attribute'],
        ['c.subject', 'line'],
      ]),
      undefined,
    ],
    [
      'a buyer kind',
      FormDataFixtures.withFields([
        ['c.type', 'buyer-kind'],
        ['c.buyerKind', 'consumer'],
      ]),
      { buyerKind: 'consumer', type: 'buyer-kind' },
    ],
    [
      'no buyer kind',
      FormDataFixtures.withFields([['c.type', 'buyer-kind']]),
      undefined,
    ],
    [
      'an order amount',
      FormDataFixtures.withFields([
        ['c.type', 'order-amount'],
        ['c.currencyCode', 'eur'],
        ['c.from', ''],
        ['c.to', '150.00'],
      ]),
      {
        currencyCode: 'eur',
        range: { from: null, to: { decimals: 2, value: 15000 } },
        type: 'order-amount',
      },
    ],
    [
      'an order amount without a range',
      FormDataFixtures.withFields([
        ['c.type', 'order-amount'],
        ['c.currencyCode', 'eur'],
      ]),
      undefined,
    ],
    [
      'a place',
      FormDataFixtures.withFields([
        ['c.type', 'place'],
        ['c.place', 'origin'],
        ['c.isNegated', 'true'],
        ['c.taxZoneIds', 'a'],
        ['c.taxZoneIds', 'b'],
      ]),
      {
        isNegated: true,
        place: 'origin',
        taxZoneIds: ['a', 'b'],
        type: 'place',
      },
    ],
    [
      'a place without tax zones',
      FormDataFixtures.withFields([
        ['c.type', 'place'],
        ['c.place', 'origin'],
      ]),
      undefined,
    ],
    [
      'tax zones without a place',
      FormDataFixtures.withFields([
        ['c.type', 'place'],
        ['c.taxZoneIds', 'a'],
      ]),
      undefined,
    ],
    [
      'the same place',
      FormDataFixtures.withFields([
        ['c.type', 'same-place'],
        ['c.firstPlace', 'seller'],
        ['c.secondPlace', 'buyer'],
        ['c.level', 'province'],
        ['c.isNegated', 'false'],
      ]),
      {
        firstPlace: 'seller',
        isNegated: false,
        level: 'province',
        secondPlace: 'buyer',
        type: 'same-place',
      },
    ],
    [
      'the same place without the first',
      FormDataFixtures.withFields([
        ['c.type', 'same-place'],
        ['c.secondPlace', 'buyer'],
        ['c.level', 'province'],
      ]),
      undefined,
    ],
    [
      'the same place without the second',
      FormDataFixtures.withFields([
        ['c.type', 'same-place'],
        ['c.firstPlace', 'seller'],
        ['c.level', 'province'],
      ]),
      undefined,
    ],
    [
      'the same place without a level',
      FormDataFixtures.withFields([
        ['c.type', 'same-place'],
        ['c.firstPlace', 'seller'],
        ['c.secondPlace', 'buyer'],
      ]),
      undefined,
    ],
    [
      'supply kinds',
      FormDataFixtures.withFields([
        ['c.type', 'supply-kind'],
        ['c.supplyKinds', 'delivery'],
        ['c.supplyKinds', 'remote'],
      ]),
      { supplyKinds: ['delivery', 'remote'], type: 'supply-kind' },
    ],
    [
      'no supply kinds',
      FormDataFixtures.withFields([['c.type', 'supply-kind']]),
      undefined,
    ],
    ['no type', FormDataFixtures.withFields([]), undefined],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxConditionCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxCondition(inputFixture, 'c');
        });

        it('should return the condition', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
