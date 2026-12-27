import { beforeAll, describe, expect, it } from 'vitest';

import { TaxAttributeSubject } from '../../../taxConditions/domain/models/TaxAttributeSubject.js';
import { TaxAttributeTestType } from '../../../taxConditions/domain/models/TaxAttributeTestType.js';
import { TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { TaxConditionType } from '../../../taxConditions/domain/models/TaxConditionType.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxRelationKind } from '../../../taxes/domain/models/TaxRelationKind.js';
import { TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { TaxFormulaFixtures } from '../../../taxRules/domain/fixtures/TaxFormulaFixtures.js';
import { TaxBracketMode } from '../../../taxRules/domain/models/TaxBracketMode.js';
import { TaxFormulaType } from '../../../taxRules/domain/models/TaxFormulaType.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { UntaxedCategory } from '../../../taxRules/domain/models/UntaxedCategory.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { buildDecimal } from '../fixtures/buildDecimal.js';
import { describeTaxedLines } from '../fixtures/describeTaxedLines.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type TaxableDelivery } from '../models/TaxableDelivery.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { TaxAttributeValueType } from '../models/TaxAttributeValueType.js';
import { calculateTaxes } from './calculateTaxes.js';

const F: typeof TaxScheduleFixtures = TaxScheduleFixtures;
const O: typeof TaxableOrderFixtures = TaxableOrderFixtures;

const FOLLOW_RULE: TaxRule = F.buildTaxRule(
  'tax',
  'shipping',
  { type: TaxTreatmentType.followItems },
  { taxClassIds: ['shipping'] },
);

function buildFollowSchedule(...taxRules: TaxRule[]): TaxSchedule {
  return F.buildForSpain([F.buildTax('tax')], [FOLLOW_RULE, ...taxRules]);
}

function buildShippedOrder(
  item: Partial<TaxableItem>,
  properties: Partial<TaxableOrder> = {},
): TaxableOrder {
  return O.buildOrder([O.buildItem('item', '200', item)], {
    deliveries: O.any.deliveries.map(
      (delivery: TaxableDelivery): TaxableDelivery => ({
        ...delivery,
        charges: [O.buildCharge('courier', '10')],
      }),
    ),
    ...properties,
  });
}

function buildReplacement(id: string, relatedTaxId: string): Tax {
  return F.buildTax(id, {
    relations: [F.buildRelation(TaxRelationKind.replaces, relatedTaxId)],
  });
}

const CONSUMER_FEE_FIXTURE: TaxSchedule = F.buildForSpain(
  [F.buildTax('fee', { scope: TaxScope.order })],
  [
    F.buildTaxRule(
      'fee',
      'consumers',
      {
        formula: {
          ...TaxFormulaFixtures.withTypeOrderFee,
          currencyCode: 'eur',
        },
        type: TaxTreatmentType.taxed,
      },
      {
        conditions: [
          {
            buyerKind: TaxBuyerKind.consumer,
            type: TaxConditionType.buyerKind,
          },
        ],
      },
    ),
  ],
);

describe('the combinations of calculateTaxes', () => {
  describe.each<[string, TaxSchedule, TaxableOrder, Record<string, string[]>]>([
    [
      'shipping of an item with two brackets',
      buildFollowSchedule(
        F.buildTaxRule(
          'tax',
          'general',
          F.buildBrackets(TaxBracketMode.slice, 'eur', [
            ['0', '0'],
            ['100', '0.1'],
          ]),
        ),
      ),
      buildShippedOrder({}),
      {
        courier: ['10.00 -> 10.50, tax 0.05 of 10.00 = 0.50'],
        item: [
          '200.00 -> 210.00, tax 0 of 100.00 = 0.00, tax 0.1 of 100.00 = 10.00',
        ],
      },
    ],
    [
      'shipping of an item whose rate includes itself',
      buildFollowSchedule(
        F.buildTaxRule(
          'tax',
          'general',
          F.buildPercentage('0.2', { rateIncludesItself: true }),
        ),
      ),
      buildShippedOrder({}),
      {
        courier: ['10.00 -> 12.50, tax 0.2 of 12.50 = 2.50'],
        item: ['200.00 -> 250.00, tax 0.2 of 250.00 = 50.00'],
      },
    ],
    [
      'shipping of an item taxed by unit',
      buildFollowSchedule(
        F.buildTaxRule('tax', 'general', {
          formula: {
            amount: buildDecimal('3'),
            currencyCode: 'eur',
            type: TaxFormulaType.unit,
            unitsAttributeKey: null,
          },
          type: TaxTreatmentType.taxed,
        }),
      ),
      buildShippedOrder({ quantity: buildDecimal('2') }),
      {
        courier: ['10.00 -> 10.00'],
        item: ['200.00 -> 206.00, tax fixed of 200.00 = 6.00'],
      },
    ],
    [
      'shipping of an untaxed item',
      buildFollowSchedule(
        F.buildTaxRule(
          'tax',
          'general',
          F.buildUntaxed(UntaxedCategory.exempt, 'EXEMPT'),
        ),
      ),
      buildShippedOrder({}),
      {
        courier: ['10.00 -> 10.00, tax EXEMPT of 10.00 = 0.00'],
        item: ['200.00 -> 200.00, tax EXEMPT of 200.00 = 0.00'],
      },
    ],
    [
      'shipping of an item without an attribute of its tax rule',
      buildFollowSchedule(
        F.buildTaxRule('tax', 'general', F.buildPercentage('0.1'), {
          conditions: [
            {
              key: 'reused',
              subject: TaxAttributeSubject.line,
              test: { flag: true, type: TaxAttributeTestType.flag },
              type: TaxConditionType.attribute,
            },
          ],
        }),
      ),
      buildShippedOrder({}),
      {
        courier: ['missing reused of item'],
        item: ['missing reused of item'],
      },
    ],
    [
      'a tax that replaces one that replaces another',
      F.buildForSpain(
        [
          buildReplacement('a', 'b'),
          buildReplacement('b', 'c'),
          F.buildTax('c'),
        ],
        ['a', 'b', 'c'].map((id: string): TaxRule =>
          F.buildTaxRule(id, 'general', F.buildPercentage('0.1')),
        ),
      ),
      O.buildOrder([O.buildItem('item', '100')]),
      {
        item: [
          '100.00 -> 120.00, c 0.1 of 100.00 = 10.00, a 0.1 of 100.00 = 10.00',
        ],
      },
    ],
    [
      'a fee for consumers and an unknown buyer',
      CONSUMER_FEE_FIXTURE,
      O.buildOrder([O.buildItem('item', '100')], {
        buyer: { ...O.any.buyer, kind: null },
      }),
      {
        fee: [
          'consumer: 0.00 -> 0.31, fee fixed of 0.00 = 0.31',
          'business: 0.00 -> 0.00',
        ],
        item: ['100.00 -> 100.00'],
      },
    ],
    [
      'a fee for consumers and an unknown destination',
      CONSUMER_FEE_FIXTURE,
      O.buildOrder([O.buildItem('item', '100')], {
        deliveries: O.any.deliveries.map(
          (delivery: TaxableDelivery): TaxableDelivery => ({
            ...delivery,
            destination: TaxAddressFixtures.empty,
          }),
        ),
      }),
      {
        fee: ['missing country_code of the destination'],
        item: ['100.00 -> 100.00'],
      },
    ],
    [
      'an order untaxed for a fee',
      F.buildForSpain(
        [F.buildTax('fee', { scope: TaxScope.order })],
        [
          F.buildTaxRule(
            'fee',
            'general',
            F.buildUntaxed(UntaxedCategory.outOfScope, 'NO-FEE'),
          ),
        ],
      ),
      O.buildOrder([O.buildItem('item', '100')]),
      {
        fee: ['0.00 -> 0.00, fee NO-FEE of 0.00 = 0.00'],
        item: ['100.00 -> 100.00'],
      },
    ],
    [
      'an unknown destination and a tax with rules for another tax class',
      F.buildForSpain(
        [F.buildTax('tax')],
        [
          F.buildTaxRule('tax', 'books', F.buildPercentage('0.04'), {
            taxClassIds: ['book'],
          }),
        ],
      ),
      O.buildOrder([O.buildItem('item', '100')], {
        deliveries: O.any.deliveries.map(
          (delivery: TaxableDelivery): TaxableDelivery => ({
            ...delivery,
            destination: TaxAddressFixtures.empty,
          }),
        ),
      }),
      { item: ['100.00 -> 100.00'] },
    ],
  ])(
    'having %s',
    (
      _: string,
      scheduleFixture: TaxSchedule,
      orderFixture: TaxableOrder,
      expected: Record<string, string[]>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeTaxedLines(
            calculateTaxes(orderFixture, scheduleFixture),
          );
        });

        it('should return its taxes', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having a number attribute with a text', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          calculateTaxes(
            O.buildOrder([
              O.buildItem('item', '20', {
                attributes: new Map([
                  ['litres', { type: TaxAttributeValueType.text, value: '1' }],
                ]),
                taxClassId: 'spirits',
              }),
            ]),
            F.withSpirits,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxableOrderInvalidError', () => {
        expect(TaxableOrderInvalidError.is(thrown)).toBe(true);
      });
    });
  });
});
