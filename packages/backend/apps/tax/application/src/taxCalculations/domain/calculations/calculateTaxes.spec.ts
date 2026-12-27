import { beforeAll, describe, expect, it } from 'vitest';

import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { type TaxRequirement } from '../../../taxRequirements/domain/models/TaxRequirement.js';
import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { buildDecimal } from '../fixtures/buildDecimal.js';
import { describeTaxedLines } from '../fixtures/describeTaxedLines.js';
import { describeTaxTotals } from '../fixtures/describeTaxTotals.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxableShippingCharge } from '../models/TaxableShippingCharge.js';
import { type TaxBuyer } from '../models/TaxBuyer.js';
import { type TaxCalculation } from '../models/TaxCalculation.js';
import { type TaxRequirementAnswer } from '../models/TaxRequirementAnswer.js';
import { type TaxSubtotal } from '../models/TaxSubtotal.js';
import { calculateTaxes } from './calculateTaxes.js';

const F: typeof TaxScheduleFixtures = TaxScheduleFixtures;
const TEXAS_FIXTURE: TaxAddress = {
  ...TaxAddressFixtures.empty,
  countryCode: 'US',
  provinceCode: 'TX',
};
const FRANCE_FIXTURE: TaxAddress = {
  ...TaxAddressFixtures.empty,
  countryCode: 'FR',
};

function buildOrderTo(
  destination: TaxAddress,
  items: readonly TaxableItem[],
  origin: TaxAddress = TaxableOrderFixtures.madrid,
): TaxableOrder {
  return TaxableOrderFixtures.buildOrder(items, {
    deliveries: [{ charges: [], destination, id: 'delivery', origin }],
  });
}

function buildOrderWithCharges(
  items: readonly TaxableItem[],
  charges: readonly TaxableShippingCharge[],
  properties: Partial<TaxableOrder> = {},
): TaxableOrder {
  return TaxableOrderFixtures.buildOrder(items, {
    deliveries: [
      {
        charges,
        destination: TaxableOrderFixtures.madrid,
        id: 'delivery',
        origin: TaxableOrderFixtures.madrid,
      },
    ],
    ...properties,
  });
}

function buildBuyer(properties: Partial<TaxBuyer>): TaxBuyer {
  return { ...TaxableOrderFixtures.any.buyer, ...properties };
}

function countOptions(texts: readonly string[]): number | string {
  const [firstText = '']: readonly string[] = texts;

  return firstText.startsWith('missing') ? firstText : texts.length;
}

function buildVehicle(id: string): TaxableItem {
  return TaxableOrderFixtures.buildItem(id, '20000', { taxClassId: 'vehicle' });
}

function buildCheckout(
  requirementAnswers: readonly TaxRequirementAnswer[],
): TaxableOrder {
  return buildOrderWithCharges(
    [
      buildVehicle('car'),
      TaxableOrderFixtures.buildItem('book', '20.80', {
        amountIncludesTax: true,
        taxClassId: 'book',
      }),
      TaxableOrderFixtures.buildItem('e-book', '10.40', {
        amountIncludesTax: true,
        supply: { type: TaxSupplyKind.remote },
        taxClassId: 'book',
      }),
      TaxableOrderFixtures.buildItem('workshop', '100', {
        supply: {
          address: TaxableOrderFixtures.madrid,
          type: TaxSupplyKind.onSite,
        },
      }),
    ],
    [TaxableOrderFixtures.buildCharge('courier', '50')],
    { requirementAnswers },
  );
}

describe(calculateTaxes, () => {
  describe('having a checkout with an unanswered tax requirement', () => {
    describe('when called', () => {
      let result: TaxCalculation;

      beforeAll(() => {
        result = calculateTaxes(buildCheckout([]), F.withSpainAndFrance);
      });

      it('should return an option for each answer', () => {
        expect(describeTaxedLines(result)).toStrictEqual({
          book: ['20.00 -> 20.80, iva 0.04 of 20.00 = 0.80'],
          car: [
            'recognition@car: 20000.00 -> 20800.00, iva 0.04 of 20000.00 = 800.00',
            'not recognition@car: 20000.00 -> 24200.00, iva 0.21 of 20000.00 = 4200.00',
          ],
          courier: [
            'recognition@car: 50.00 -> 52.00, iva 0.04 of 50.00 = 2.00',
            'not recognition@car: 50.00 -> 60.49, iva 0.21 of 49.95 = 10.49, iva 0.04 of 0.05 = 0.00',
          ],
          'e-book': ['10.00 -> 10.40, iva 0.04 of 10.00 = 0.40'],
          workshop: ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
        });
      });

      it('should return no totals', () => {
        expect(result.totals).toBeNull();
      });

      it('should return the tax requirement that the options name', () => {
        expect(
          result.taxRequirements.map(({ id }: TaxRequirement): string => id),
        ).toStrictEqual(['recognition']);
      });
    });
  });

  describe.each<[boolean, string[], string[]]>([
    [
      true,
      ['20180.00', '21004.20', '21004.20'],
      ['20000.00 -> 20800.00, iva 0.04 of 20000.00 = 800.00'],
    ],
    [
      false,
      ['20180.00', '24412.69', '24412.69'],
      ['20000.00 -> 24200.00, iva 0.21 of 20000.00 = 4200.00'],
    ],
  ])(
    'having the tax requirement answered with %s',
    (isMet: boolean, expectedTotals: string[], expectedCar: string[]) => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(() => {
          result = calculateTaxes(
            buildCheckout([
              { isMet, lineIds: ['car'], taxRequirementId: 'recognition' },
            ]),
            F.withSpainAndFrance,
          );
        });

        it('should settle the line on the option with that assumption', () => {
          expect(describeTaxedLines(result)['car']).toStrictEqual(expectedCar);
        });

        it('should return the totals', () => {
          expect(describeTaxTotals(result)).toStrictEqual(expectedTotals);
        });

        it('should return subtotals that add up to the gross amount', () => {
          expect(
            result.totals?.subtotals.reduce(
              (sum: bigint, { amount }: TaxSubtotal): bigint =>
                sum + amount.value,
              result.totals.netAmount.value,
            ),
          ).toBe(result.totals?.grossAmount.value);
        });
      });
    },
  );

  describe.each<[number, (string | number)[]]>([
    [5, [2, 2, 2, 2, 2, 32]],
    [6, [2, 2, 2, 2, 2, 2, 'missing recognition of car 0']],
  ])(
    'having %s undecided items and their shipping',
    (count: number, expected: (string | number)[]) => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(() => {
          result = calculateTaxes(
            buildOrderWithCharges(
              Array.from({ length: count }, (_: unknown, index: number) =>
                buildVehicle(`car ${String(index)}`),
              ).map((item: TaxableItem, index: number): TaxableItem => ({
                ...item,
                amount: buildDecimal(String(10_000 * 2 ** index)),
              })),
              [TaxableOrderFixtures.buildCharge('courier', '5000')],
            ),
            F.withSpainAndFrance,
          );
        });

        it('should return 32 options at most', () => {
          expect(
            Object.values(describeTaxedLines(result)).map(countOptions),
          ).toStrictEqual(expected);
        });
      });
    },
  );

  describe.each<[string, TaxableOrder, Record<string, string[]>]>([
    [
      'a tax requirement that is not met for any line',
      TaxableOrderFixtures.buildOrder(
        [buildVehicle('car 1'), buildVehicle('car 2')],
        {
          requirementAnswers: [
            { isMet: false, lineIds: [], taxRequirementId: 'recognition' },
          ],
        },
      ),
      {
        'car 1': ['20000.00 -> 24200.00, iva 0.21 of 20000.00 = 4200.00'],
        'car 2': ['20000.00 -> 24200.00, iva 0.21 of 20000.00 = 4200.00'],
      },
    ],
    [
      'a destination without its province',
      buildOrderTo({ ...TaxAddressFixtures.empty, countryCode: 'ES' }, [
        TaxableOrderFixtures.buildItem('item', '100'),
      ]),
      { item: ['missing province_code of the destination'] },
    ],
    [
      'an empty destination',
      buildOrderTo(TaxAddressFixtures.empty, [
        TaxableOrderFixtures.buildItem('item', '100'),
      ]),
      { item: ['missing country_code of the destination'] },
    ],
    [
      'a destination in the Canary Islands',
      buildOrderTo(
        {
          ...TaxAddressFixtures.empty,
          countryCode: 'ES',
          provinceCode: 'GC',
        },
        [TaxableOrderFixtures.buildItem('item', '100')],
      ),
      { item: ['100.00 -> 107.00, igic 0.07 of 100.00 = 7.00'] },
    ],
    [
      'a destination without taxes, and an amount that includes them',
      buildOrderTo(TEXAS_FIXTURE, [
        TaxableOrderFixtures.buildItem('item', '100', {
          amountIncludesTax: true,
        }),
      ]),
      { item: ['100.00 -> 100.00'] },
    ],
    [
      'an unknown buyer in a country with a rule for businesses',
      {
        ...buildOrderTo(FRANCE_FIXTURE, [
          TaxableOrderFixtures.buildItem('item', '100'),
        ]),
        buyer: buildBuyer({ kind: null }),
      },
      {
        item: [
          'consumer: 100.00 -> 120.00, tva 0.2 of 100.00 = 20.00',
          'business & vat number: 100.00 -> 100.00, tva VATEX-EU-IC of 100.00 = 0.00',
          'business & not vat number: 100.00 -> 120.00, tva 0.2 of 100.00 = 20.00',
        ],
      },
    ],
    [
      'an unknown buyer that changes nothing',
      TaxableOrderFixtures.buildOrder(
        [TaxableOrderFixtures.buildItem('item', '100')],
        {
          buyer: buildBuyer({ kind: null }),
        },
      ),
      { item: ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'] },
    ],
    [
      'a consumer in a country with a rule for businesses',
      buildOrderTo(FRANCE_FIXTURE, [
        TaxableOrderFixtures.buildItem('item', '100'),
      ]),
      { item: ['100.00 -> 120.00, tva 0.2 of 100.00 = 20.00'] },
    ],
    [
      'two deliveries to two countries',
      TaxableOrderFixtures.buildOrder(
        [
          TaxableOrderFixtures.buildItem('to Spain', '100'),
          TaxableOrderFixtures.buildItem('to France', '100', {
            supply: {
              deliveryId: 'delivery 2',
              type: TaxSupplyKind.delivery,
            },
          }),
        ],
        {
          deliveries: [
            ...TaxableOrderFixtures.any.deliveries,
            {
              charges: [TaxableOrderFixtures.buildCharge('courier', '10')],
              destination: FRANCE_FIXTURE,
              id: 'delivery 2',
              origin: TaxableOrderFixtures.madrid,
            },
          ],
        },
      ),
      {
        courier: ['10.00 -> 12.00, tva 0.2 of 10.00 = 2.00'],
        'to France': ['100.00 -> 120.00, tva 0.2 of 100.00 = 20.00'],
        'to Spain': ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
      },
    ],
    [
      'a shipping charge of mixed goods',
      buildOrderWithCharges(
        [
          TaxableOrderFixtures.buildItem('chair', '100'),
          TaxableOrderFixtures.buildItem('book', '50', { taxClassId: 'book' }),
        ],
        [
          TaxableOrderFixtures.buildCharge('courier', '6'),
          TaxableOrderFixtures.buildCharge('courier with tax', '6.92', {
            amountIncludesTax: true,
          }),
        ],
      ),
      {
        book: ['50.00 -> 52.00, iva 0.04 of 50.00 = 2.00'],
        chair: ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
        courier: [
          '6.00 -> 6.92, iva 0.21 of 4.00 = 0.84, iva 0.04 of 2.00 = 0.08',
        ],
        'courier with tax': [
          '6.00 -> 6.92, iva 0.21 of 4.00 = 0.84, iva 0.04 of 2.00 = 0.08',
        ],
      },
    ],
    [
      'a shipping charge of free goods',
      buildOrderWithCharges(
        [TaxableOrderFixtures.buildItem('gift', '0', { taxClassId: 'book' })],
        [TaxableOrderFixtures.buildCharge('courier', '10')],
      ),
      {
        courier: ['10.00 -> 12.10, iva 0.21 of 10.00 = 2.10'],
        gift: ['0.00 -> 0.00, iva 0.04 of 0.00 = 0.00'],
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      orderFixture: TaxableOrder,
      expected: Record<string, string[]>,
    ) => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(() => {
          result = calculateTaxes(orderFixture, F.withSpainAndFrance);
        });

        it('should return the options or what is missing', () => {
          expect(describeTaxedLines(result)).toStrictEqual(expected);
        });
      });
    },
  );
});
