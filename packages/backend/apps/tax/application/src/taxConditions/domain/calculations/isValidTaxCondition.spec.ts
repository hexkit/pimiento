import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../fixtures/TaxConditionFixtures.js';
import { TaxAttributeTestType } from '../models/TaxAttributeTestType.js';
import { type TaxCondition } from '../models/TaxCondition.js';
import { isValidTaxCondition } from './isValidTaxCondition.js';

describe(isValidTaxCondition, () => {
  describe.each<[string, TaxCondition, boolean]>([
    ['a buyer kind', TaxConditionFixtures.withTypeBuyerKind, true],
    ['a supply kind', TaxConditionFixtures.withTypeSupplyKind, true],
    [
      'no supply kinds',
      { ...TaxConditionFixtures.withTypeSupplyKind, supplyKinds: [] },
      false,
    ],
    ['a place', TaxConditionFixtures.withTypePlace, true],
    [
      'a place without tax zones',
      { ...TaxConditionFixtures.withTypePlace, taxZoneIds: [] },
      false,
    ],
    ['two places', TaxConditionFixtures.withTypeSamePlace, true],
    [
      'the same place twice',
      {
        ...TaxConditionFixtures.withTypeSamePlace,
        secondPlace: TaxConditionFixtures.withTypeSamePlace.firstPlace,
      },
      false,
    ],
    ['an order amount', TaxConditionFixtures.withTypeOrderAmount, true],
    [
      'an order amount with an uppercase currency',
      { ...TaxConditionFixtures.withTypeOrderAmount, currencyCode: 'EUR' },
      false,
    ],
    [
      'an order amount without a range',
      {
        ...TaxConditionFixtures.withTypeOrderAmount,
        range: { from: null, to: null },
      },
      false,
    ],
    [
      'an attribute that is present',
      TaxConditionFixtures.withTypeAttribute,
      true,
    ],
    [
      'an attribute without a key',
      { ...TaxConditionFixtures.withTypeAttribute, key: ' ' },
      false,
    ],
    [
      'an attribute with a flag',
      {
        ...TaxConditionFixtures.withTypeAttribute,
        test: { flag: false, type: TaxAttributeTestType.flag },
      },
      true,
    ],
    [
      'an attribute with a number',
      {
        ...TaxConditionFixtures.withTypeAttribute,
        test: {
          range: { from: { decimals: 0, value: 1n }, to: null },
          type: TaxAttributeTestType.number,
        },
      },
      true,
    ],
    [
      'an attribute with a number without a range',
      {
        ...TaxConditionFixtures.withTypeAttribute,
        test: {
          range: { from: null, to: null },
          type: TaxAttributeTestType.number,
        },
      },
      false,
    ],
    [
      'an attribute with a text',
      {
        ...TaxConditionFixtures.withTypeAttribute,
        test: {
          isNegated: false,
          type: TaxAttributeTestType.text,
          values: ['recargo'],
        },
      },
      true,
    ],
    [
      'an attribute with a text without values',
      {
        ...TaxConditionFixtures.withTypeAttribute,
        test: { isNegated: false, type: TaxAttributeTestType.text, values: [] },
      },
      false,
    ],
  ])(
    'having %s',
    (_: string, conditionFixture: TaxCondition, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxCondition(conditionFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
