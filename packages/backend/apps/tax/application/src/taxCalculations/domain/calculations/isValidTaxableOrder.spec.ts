import { beforeAll, describe, expect, it } from 'vitest';

import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { buildDecimal } from '../fixtures/buildDecimal.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { type TaxableDelivery } from '../models/TaxableDelivery.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxableShippingCharge } from '../models/TaxableShippingCharge.js';
import { type TaxRequirementAnswer } from '../models/TaxRequirementAnswer.js';
import { isValidTaxableOrder } from './isValidTaxableOrder.js';

const O: typeof TaxableOrderFixtures = TaxableOrderFixtures;
const TAX_REQUIREMENT_ID_FIXTURE: string =
  'd1000000-0000-4000-8000-000000000001';

function buildAnswer(
  properties: Partial<TaxRequirementAnswer>,
): TaxRequirementAnswer {
  return {
    isMet: true,
    lineIds: [],
    taxRequirementId: TAX_REQUIREMENT_ID_FIXTURE,
    ...properties,
  };
}

function buildOrderWithItem(properties: Partial<TaxableItem>): TaxableOrder {
  return O.buildOrder([{ ...O.anyItem, ...properties }]);
}

function buildOrderWithCharge(
  properties: Partial<TaxableShippingCharge>,
): TaxableOrder {
  return {
    ...O.any,
    deliveries: O.any.deliveries.map(
      (delivery: TaxableDelivery): TaxableDelivery => ({
        ...delivery,
        charges: [{ ...O.anyShippingCharge, ...properties }],
      }),
    ),
  };
}

describe(isValidTaxableOrder, () => {
  describe.each<[string, TaxableOrder, boolean]>([
    ['an order', O.any, true],
    ['a shipping charge', buildOrderWithCharge({}), true],
    [
      'fewer decimals',
      buildOrderWithItem({ amount: buildDecimal('10') }),
      true,
    ],
    [
      'an answer for each line',
      {
        ...O.buildOrder([O.buildItem('a', '1'), O.buildItem('b', '1')]),
        requirementAnswers: [
          buildAnswer({ lineIds: ['a'] }),
          buildAnswer({ isMet: false, lineIds: ['b'] }),
        ],
      },
      true,
    ],
    ['no items', O.buildOrder([]), false],
    ['a repeated item', O.buildOrder([O.anyItem, O.anyItem]), false],
    [
      'a shipping charge with the identifier of an item',
      buildOrderWithCharge({ id: O.anyItem.id }),
      false,
    ],
    [
      'a repeated delivery',
      {
        ...O.any,
        deliveries: [...O.any.deliveries, ...O.any.deliveries],
      },
      false,
    ],
    [
      'a blank delivery identifier',
      {
        ...O.any,
        deliveries: O.any.deliveries.map(
          (delivery: TaxableDelivery): TaxableDelivery => ({
            ...delivery,
            id: ' ',
          }),
        ),
        items: [{ ...O.anyItem, supply: { type: TaxSupplyKind.remote } }],
      },
      false,
    ],
    [
      'an unknown delivery',
      buildOrderWithItem({
        supply: { deliveryId: 'unknown', type: TaxSupplyKind.delivery },
      }),
      false,
    ],
    [
      'an invalid site',
      buildOrderWithItem({
        supply: {
          address: { ...O.madrid, countryCode: 'XX' },
          type: TaxSupplyKind.onSite,
        },
      }),
      false,
    ],
    ['no quantity', buildOrderWithItem({ quantity: buildDecimal('0') }), false],
    [
      'a negative amount',
      buildOrderWithItem({ amount: { decimals: 2, value: -1n } }),
      false,
    ],
    [
      'more decimals than the currency',
      buildOrderWithItem({ amount: buildDecimal('10.005') }),
      false,
    ],
    [
      'a shipping charge with more decimals than the currency',
      buildOrderWithCharge({ amount: buildDecimal('10.005') }),
      false,
    ],
    ['a blank identifier', buildOrderWithItem({ id: '' }), false],
    [
      'a malformed tax class',
      buildOrderWithItem({ taxClassId: 'not-a-uuid' }),
      false,
    ],
    [
      'an attribute with a blank key',
      buildOrderWithItem({ attributes: O.buildNumberAttribute(' ', '1') }),
      false,
    ],
    [
      'a negative attribute',
      buildOrderWithItem({ attributes: O.buildNumberAttribute('cost', '-1') }),
      false,
    ],
    ['an invalid currency', { ...O.any, currencyCode: 'EUR' }, false],
    ['negative currency decimals', { ...O.any, currencyDecimals: -1 }, false],
    ['too many currency decimals', { ...O.any, currencyDecimals: 9 }, false],
    ['an invalid date', { ...O.any, taxableOn: '2026-02-30' }, false],
    [
      'an invalid seller address',
      { ...O.any, sellerAddress: { ...O.madrid, provinceCode: 'XX' } },
      false,
    ],
    [
      'an invalid buyer address',
      {
        ...O.any,
        buyer: { ...O.any.buyer, address: { ...O.madrid, city: '' } },
      },
      false,
    ],
    [
      'an answer for an unknown line',
      {
        ...O.any,
        requirementAnswers: [buildAnswer({ lineIds: ['unknown'] })],
      },
      false,
    ],
    [
      'a malformed tax requirement',
      {
        ...O.any,
        requirementAnswers: [buildAnswer({ taxRequirementId: 'not-a-uuid' })],
      },
      false,
    ],
    [
      'two answers for a line, one of them for every line',
      {
        ...O.any,
        requirementAnswers: [
          buildAnswer({}),
          buildAnswer({ isMet: false, lineIds: [O.anyItem.id] }),
        ],
      },
      false,
    ],
  ])(
    'having %s',
    (_: string, orderFixture: TaxableOrder, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxableOrder(orderFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
