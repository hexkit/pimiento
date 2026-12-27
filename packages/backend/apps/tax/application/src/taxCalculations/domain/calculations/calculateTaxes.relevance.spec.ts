import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { type TaxAttributeCondition } from '../../../taxConditions/domain/models/TaxAttributeCondition.js';
import { TaxAttributeTestType } from '../../../taxConditions/domain/models/TaxAttributeTestType.js';
import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { type TaxOrderAmountCondition } from '../../../taxConditions/domain/models/TaxOrderAmountCondition.js';
import { TaxRelationKind } from '../../../taxes/domain/models/TaxRelationKind.js';
import { TaxRequirementScope } from '../../../taxRequirements/domain/models/TaxRequirementScope.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { buildDecimal } from '../fixtures/buildDecimal.js';
import { describeTaxedLines } from '../fixtures/describeTaxedLines.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';
import { type TaxCalculation } from '../models/TaxCalculation.js';
import { TaxCurrencyMismatchError } from '../models/TaxCurrencyMismatchError.js';
import { type TaxRequirementAnswer } from '../models/TaxRequirementAnswer.js';
import { calculateTaxes } from './calculateTaxes.js';

const F: typeof TaxScheduleFixtures = TaxScheduleFixtures;
const O: typeof TaxableOrderFixtures = TaxableOrderFixtures;

const ORDER_FIXTURE: TaxableOrder = O.buildOrder([O.buildItem('item', '100')]);
const HEAVY_FIXTURE: TaxAttributeCondition = {
  ...TaxConditionFixtures.withTypeAttribute,
  key: 'weight',
  test: {
    range: { from: buildDecimal('1'), to: null },
    type: TaxAttributeTestType.number,
  },
};
const KRONE_AMOUNT_FIXTURE: TaxOrderAmountCondition = {
  ...TaxConditionFixtures.withTypeOrderAmount,
  currencyCode: 'nok',
};

function buildOrderTo(destination: TaxAddress): TaxableOrder {
  return O.buildOrder([O.buildItem('item', '100')], {
    deliveries: [
      { charges: [], destination, id: 'delivery', origin: O.madrid },
    ],
  });
}

function buildOrderWithCourier(
  items: readonly TaxableItem[],
  destination: TaxAddress,
): TaxableOrder {
  return O.buildOrder(items, {
    deliveries: [
      {
        charges: [O.buildCharge('courier', '10')],
        destination,
        id: 'delivery',
        origin: O.madrid,
      },
    ],
  });
}

const FOLLOWING_RULE_FIXTURE: TaxRule = F.buildTaxRule(
  'icms',
  'shipping',
  { type: TaxTreatmentType.followItems },
  { taxClassIds: ['shipping'] },
);
const VEHICLE_RULES_FIXTURE: TaxRule[] = [
  FOLLOWING_RULE_FIXTURE,
  F.buildTaxRule('icms', 'vehicles', F.buildPercentage('0.21'), {
    taxClassIds: ['vehicle'],
  }),
];

/** A Norwegian tax on orders below an amount in kroner, and a Spanish tax. */
const NORWAY_SCHEDULE_FIXTURE: TaxSchedule = F.build({
  taxes: [
    F.buildTax('voec', { taxZoneId: 'norway' }),
    F.buildTax('iva', { taxZoneId: 'spain' }),
  ],
  taxRules: [
    F.buildTaxRule('voec', 'low value', F.buildPercentage('0.25'), {
      conditions: [KRONE_AMOUNT_FIXTURE],
    }),
    F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
  ],
  taxZones: [
    F.buildTaxZone('norway', [F.buildArea('NO')]),
    F.buildTaxZone('spain', [F.buildArea('ES')]),
  ],
});

function buildRequirementSchedule(): TaxSchedule {
  return {
    ...F.buildForSpain(
      [F.buildTax('iva')],
      [
        F.buildTaxRule('iva', 'reduced', F.buildPercentage('0.04'), {
          conditions: [KRONE_AMOUNT_FIXTURE],
          taxRequirementIds: ['proof'],
        }),
        F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
      ],
    ),
    taxRequirements: [F.buildTaxRequirement('proof', TaxRequirementScope.line)],
  };
}

/** The base of a tax includes a duty that is charged in Norway only. */
function buildDutySchedule(kind: TaxRelationKind): TaxSchedule {
  return F.build({
    taxes: [
      F.buildTax('iva', {
        relations: [F.buildRelation(kind, 'duty', [HEAVY_FIXTURE])],
        taxZoneId: 'spain',
      }),
      F.buildTax('duty', { taxZoneId: 'norway' }),
    ],
    taxRules: [
      F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
      F.buildTaxRule('duty', 'general', F.buildPercentage('0.05')),
    ],
    taxZones: NORWAY_SCHEDULE_FIXTURE.taxZones,
  });
}

function buildReplacementSchedule(
  replacementConditions: readonly TaxCondition[],
  oldConditions: readonly TaxCondition[],
): TaxSchedule {
  return F.buildForSpain(
    [
      F.buildTax('new', {
        relations: [
          F.buildRelation(
            TaxRelationKind.replaces,
            'old',
            replacementConditions,
          ),
        ],
      }),
      F.buildTax('old'),
    ],
    [
      F.buildTaxRule('new', 'general', F.buildPercentage('0.21')),
      F.buildTaxRule('old', 'heavy', F.buildPercentage('0.05'), {
        conditions: oldConditions,
      }),
    ],
  );
}

describe(calculateTaxes, () => {
  describe.each<[string, TaxableOrder, TaxSchedule, string[]]>([
    [
      'an amount in another currency and no destination country',
      buildOrderTo(TaxAddressFixtures.empty),
      NORWAY_SCHEDULE_FIXTURE,
      ['missing country_code of the destination'],
    ],
    [
      'an amount in another currency of a tax of another country',
      ORDER_FIXTURE,
      NORWAY_SCHEDULE_FIXTURE,
      ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
    ],
    [
      'an amount in another currency and a tax requirement that is not met',
      {
        ...ORDER_FIXTURE,
        requirementAnswers: [
          { isMet: false, lineIds: [], taxRequirementId: 'proof' },
        ],
      },
      buildRequirementSchedule(),
      ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
    ],
    [
      'a base that includes a tax that is not on the line',
      ORDER_FIXTURE,
      buildDutySchedule(TaxRelationKind.baseIncludes),
      ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
    ],
    [
      'a credit of a tax that is not on the line',
      ORDER_FIXTURE,
      buildDutySchedule(TaxRelationKind.credits),
      ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
    ],
    [
      'a base that is only another tax when an unknown attribute says so',
      ORDER_FIXTURE,
      buildDutySchedule(TaxRelationKind.baseIs),
      ['missing weight of item'],
    ],
    [
      'an unknown attribute that only a replaced tax needs',
      ORDER_FIXTURE,
      buildReplacementSchedule([], [HEAVY_FIXTURE]),
      ['100.00 -> 121.00, new 0.21 of 100.00 = 21.00'],
    ],
    [
      'an amount in another currency of a tax that an unknown attribute replaces',
      ORDER_FIXTURE,
      buildReplacementSchedule([HEAVY_FIXTURE], [KRONE_AMOUNT_FIXTURE]),
      ['missing weight of item'],
    ],
    [
      'an amount in another currency for one kind of buyer',
      { ...ORDER_FIXTURE, buyer: { ...ORDER_FIXTURE.buyer, kind: null } },
      F.buildForSpain(
        [F.buildTax('iva')],
        [
          F.buildTaxRule('iva', 'business', F.buildPercentage('0.05'), {
            conditions: [
              TaxConditionFixtures.withTypeBuyerKind,
              KRONE_AMOUNT_FIXTURE,
            ],
          }),
          F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
        ],
      ),
      ['missing the kind of the buyer'],
    ],
    [
      'an amount in another currency and a tax requirement without an answer',
      ORDER_FIXTURE,
      buildRequirementSchedule(),
      ['missing proof of item'],
    ],
    [
      'an unknown attribute that decides whether a tax is replaced',
      ORDER_FIXTURE,
      buildReplacementSchedule([HEAVY_FIXTURE], []),
      ['missing weight of item'],
    ],
    [
      'two tax rules with the same rate for the two kinds of buyer',
      { ...ORDER_FIXTURE, buyer: { ...ORDER_FIXTURE.buyer, kind: null } },
      F.buildForSpain(
        [F.buildTax('iva')],
        [
          F.buildTaxRule('iva', 'business', F.buildPercentage('0.21'), {
            conditions: [TaxConditionFixtures.withTypeBuyerKind],
          }),
          F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
        ],
      ),
      ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'],
    ],
  ])(
    'having %s',
    (
      _: string,
      orderFixture: TaxableOrder,
      scheduleFixture: TaxSchedule,
      expected: string[],
    ) => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(() => {
          result = calculateTaxes(orderFixture, scheduleFixture);
        });

        it('should ask only for what changes the taxes', () => {
          expect(describeTaxedLines(result)).toStrictEqual({ item: expected });
        });
      });
    },
  );

  describe.each<
    [string, TaxableOrder, TaxSchedule, { is(value: unknown): boolean }]
  >([
    [
      'an amount in another currency of a tax rule that matches',
      buildOrderTo({ ...TaxAddressFixtures.empty, countryCode: 'NO' }),
      NORWAY_SCHEDULE_FIXTURE,
      TaxCurrencyMismatchError,
    ],
    [
      'a gross amount above 64 bits',
      O.buildOrder([
        O.buildItem('item', '100', {
          amount: { decimals: 2, value: 9_000_000_000_000_000_000n },
        }),
      ]),
      NORWAY_SCHEDULE_FIXTURE,
      TaxableOrderInvalidError,
    ],
  ])(
    'having %s',
    (
      _: string,
      orderFixture: TaxableOrder,
      scheduleFixture: TaxSchedule,
      errorType: { is(value: unknown): boolean },
    ) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(() => {
          try {
            calculateTaxes(orderFixture, scheduleFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw the expected error', () => {
          expect(errorType.is(thrown)).toBe(true);
        });
      });
    },
  );

  describe.each<[string, [string, string], string[]]>([
    [
      'two items with the same net amount, and the tax inside',
      ['121', '100'],
      ['10.00 -> 11.05, iva 0.21 of 5.00 = 1.05, iva 0 of 5.00 = 0.00'],
    ],
    [
      'two items with different net amounts, and the tax inside',
      ['121', '300'],
      ['10.00 -> 10.53, iva 0.21 of 2.50 = 0.53, iva 0 of 7.50 = 0.00'],
    ],
  ])(
    'having a shipping charge of %s',
    (
      _: string,
      [chairFixture, bookFixture]: [string, string],
      expected: string[],
    ) => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(() => {
          result = calculateTaxes(
            O.buildOrder(
              [
                O.buildItem('chair', chairFixture, { amountIncludesTax: true }),
                O.buildItem('book', bookFixture, {
                  amountIncludesTax: true,
                  taxClassId: 'book',
                }),
              ],
              {
                deliveries: [
                  {
                    charges: [O.buildCharge('courier', '10')],
                    destination: O.madrid,
                    id: 'delivery',
                    origin: O.madrid,
                  },
                ],
              },
            ),
            F.buildForSpain(
              [F.buildTax('iva')],
              [
                F.buildTaxRule(
                  'iva',
                  'shipping',
                  { type: TaxTreatmentType.followItems },
                  { taxClassIds: ['shipping'] },
                ),
                F.buildTaxRule('iva', 'books', F.buildPercentage('0'), {
                  taxClassIds: ['book'],
                }),
                F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
              ],
            ),
          );
        });

        it('should split the charge by the net amounts', () => {
          expect(describeTaxedLines(result)['courier']).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having a shipping charge of items with a reduced base', () => {
    describe('when called', () => {
      let result: TaxCalculation;

      beforeAll(() => {
        result = calculateTaxes(
          buildOrderWithCourier(
            [
              O.buildItem('chair', '100'),
              O.buildItem('book', '300', { taxClassId: 'book' }),
            ],
            O.madrid,
          ),
          F.buildForSpain(
            [F.buildTax('icms')],
            [
              FOLLOWING_RULE_FIXTURE,
              F.buildTaxRule(
                'icms',
                'books',
                F.buildPercentage('0.18', {
                  baseMultiplier: buildDecimal('0.5'),
                }),
                { taxClassIds: ['book'] },
              ),
              F.buildTaxRule('icms', 'general', F.buildPercentage('0.18')),
            ],
          ),
        );
      });

      it('should reduce the base of the part of each item', () => {
        expect(describeTaxedLines(result)['courier']).toStrictEqual([
          '10.00 -> 11.13, icms 0.18 of 6.25 = 1.13',
        ]);
      });
    });
  });

  describe('having a shipping charge of an item that its tax never reaches', () => {
    describe('when called, and the destination is unknown', () => {
      let result: TaxCalculation;

      beforeAll(() => {
        result = calculateTaxes(
          buildOrderWithCourier(
            [O.buildItem('book', '20', { taxClassId: 'book' })],
            TaxAddressFixtures.empty,
          ),
          F.buildForSpain([F.buildTax('icms')], VEHICLE_RULES_FIXTURE),
        );
      });

      it('should ask for nothing', () => {
        expect(describeTaxedLines(result)).toStrictEqual({
          book: ['20.00 -> 20.00'],
          courier: ['10.00 -> 10.00'],
        });
      });
    });

    describe('when called, and its tax replaces another one', () => {
      let result: TaxCalculation;

      beforeAll(() => {
        result = calculateTaxes(
          buildOrderWithCourier(
            [O.buildItem('book', '20', { taxClassId: 'book' })],
            TaxAddressFixtures.empty,
          ),
          F.buildForSpain(
            [
              F.buildTax('icms', {
                relations: [F.buildRelation(TaxRelationKind.replaces, 'iss')],
              }),
              F.buildTax('iss'),
            ],
            VEHICLE_RULES_FIXTURE,
          ),
        );
      });

      it('should ask for the destination', () => {
        expect(describeTaxedLines(result)['courier']).toStrictEqual([
          'missing country_code of the destination',
        ]);
      });
    });
  });

  describe.each<[string, readonly TaxRequirementAnswer[], string[]]>([
    [
      'an unanswered requirement of the item',
      [],
      ['missing proof of the order'],
    ],
    [
      'a requirement that the item does not meet',
      [{ isMet: false, lineIds: [], taxRequirementId: 'proof' }],
      ['10.00 -> 10.00, iss 0 of 10.00 = 0.00'],
    ],
  ])(
    'having a shipping charge whose tax may be replaced, and %s',
    (
      _: string,
      requirementAnswersFixture: readonly TaxRequirementAnswer[],
      expected: string[],
    ) => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(() => {
          result = calculateTaxes(
            {
              ...buildOrderWithCourier([O.buildItem('item', '20')], O.madrid),
              requirementAnswers: requirementAnswersFixture,
            },
            {
              ...F.buildForSpain(
                [
                  F.buildTax('icms'),
                  F.buildTax('iss', {
                    relations: [
                      F.buildRelation(TaxRelationKind.replaces, 'icms', [
                        KRONE_AMOUNT_FIXTURE,
                      ]),
                    ],
                  }),
                ],
                [
                  FOLLOWING_RULE_FIXTURE,
                  F.buildTaxRule('icms', 'proven', F.buildPercentage('0.18'), {
                    taxRequirementIds: ['proof'],
                  }),
                  F.buildTaxRule('iss', 'shipping', F.buildPercentage('0'), {
                    taxClassIds: ['shipping'],
                  }),
                ],
              ),
              taxRequirements: [
                F.buildTaxRequirement('proof', TaxRequirementScope.order),
              ],
            },
          );
        });

        it('should ask only for what can settle it', () => {
          expect(describeTaxedLines(result)['courier']).toStrictEqual(expected);
        });
      });
    },
  );

  describe('having a shipping charge of an item without a net amount', () => {
    describe('when called', () => {
      let result: TaxCalculation;

      beforeAll(() => {
        result = calculateTaxes(
          O.buildOrder(
            [
              O.buildItem('gin', '3', {
                amountIncludesTax: true,
                attributes: O.buildNumberAttribute('litres', '0.56'),
                taxClassId: 'spirits',
              }),
            ],
            {
              deliveries: [
                {
                  charges: [O.buildCharge('courier', '10')],
                  destination: O.madrid,
                  id: 'delivery',
                  origin: O.madrid,
                },
              ],
            },
          ),
          {
            ...F.withSpirits,
            taxRules: [
              F.buildTaxRule(
                'iva',
                'shipping',
                { type: TaxTreatmentType.followItems },
                { taxClassIds: ['shipping'] },
              ),
              ...F.withSpirits.taxRules,
            ],
          },
        );
      });

      it('should split the charge by the amounts sent', () => {
        expect(describeTaxedLines(result)['courier']).toStrictEqual([
          '10.00 -> 12.10, iva 0.21 of 10.00 = 2.10',
        ]);
      });
    });
  });
});
