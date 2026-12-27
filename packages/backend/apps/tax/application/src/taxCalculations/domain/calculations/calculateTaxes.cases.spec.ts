import { beforeAll, describe, expect, it } from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { TaxConditionType } from '../../../taxConditions/domain/models/TaxConditionType.js';
import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxEffect } from '../../../taxes/domain/models/TaxEffect.js';
import { TaxRelationKind } from '../../../taxes/domain/models/TaxRelationKind.js';
import { TaxRoundingLevel } from '../../../taxes/domain/models/TaxRoundingLevel.js';
import { TaxRoundingMode } from '../../../taxes/domain/models/TaxRoundingMode.js';
import { TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { TaxFormulaFixtures } from '../../../taxRules/domain/fixtures/TaxFormulaFixtures.js';
import { TaxBracketMode } from '../../../taxRules/domain/models/TaxBracketMode.js';
import { type TaxRule } from '../../../taxRules/domain/models/TaxRule.js';
import { type TaxTreatment } from '../../../taxRules/domain/models/TaxTreatment.js';
import { TaxTreatmentType } from '../../../taxRules/domain/models/TaxTreatmentType.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { buildDecimal } from '../fixtures/buildDecimal.js';
import { describeTaxedLines } from '../fixtures/describeTaxedLines.js';
import { describeTaxTotals } from '../fixtures/describeTaxTotals.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type AppliedTax } from '../models/AppliedTax.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxCalculation } from '../models/TaxCalculation.js';
import { TaxCurrencyMismatchError } from '../models/TaxCurrencyMismatchError.js';
import { type TaxedLine } from '../models/TaxedLine.js';
import { type TaxOption } from '../models/TaxOption.js';
import { calculateTaxes } from './calculateTaxes.js';

const F: typeof TaxScheduleFixtures = TaxScheduleFixtures;
const O: typeof TaxableOrderFixtures = TaxableOrderFixtures;

function buildSingleTaxSchedule(
  treatment: TaxTreatment,
  conditions: readonly TaxCondition[] = [],
): TaxSchedule {
  return F.buildForSpain(
    [F.buildTax('tax')],
    [F.buildTaxRule('tax', 'general', treatment, { conditions })],
  );
}

function buildBottle(amount: string, amountIncludesTax: boolean): TaxableItem {
  return O.buildItem('item', amount, {
    amountIncludesTax,
    attributes: O.buildNumberAttribute('litres', '0.56'),
    quantity: buildDecimal('2'),
    taxClassId: 'spirits',
  });
}

function buildUsedItem(amount: string, purchaseCost: string): TaxableItem {
  return O.buildItem('item', amount, {
    amountIncludesTax: true,
    attributes: O.buildNumberAttribute('purchase_cost', purchaseCost),
  });
}

const BRAZIL_FIXTURE: TaxSchedule = F.buildForSpain(
  [
    F.buildTax('icms', {
      relations: [
        F.buildRelation(TaxRelationKind.baseIncludes, 'ipi', [
          {
            buyerKind: TaxBuyerKind.consumer,
            type: TaxConditionType.buyerKind,
          },
        ]),
      ],
    }),
    F.buildTax('ipi'),
  ],
  [
    F.buildTaxRule('ipi', 'general', F.buildPercentage('0.05')),
    F.buildTaxRule(
      'icms',
      'general',
      F.buildPercentage('0.18', { rateIncludesItself: true }),
    ),
  ],
);

const SUBSTITUTION_FIXTURE: TaxSchedule = F.buildForSpain(
  [
    F.buildTax('ipi'),
    F.buildTax('icms', { effect: TaxEffect.report }),
    F.buildTax('st', {
      relations: [
        F.buildRelation(TaxRelationKind.baseIncludes, 'ipi'),
        F.buildRelation(TaxRelationKind.credits, 'icms'),
      ],
    }),
  ],
  [
    F.buildTaxRule('ipi', 'general', F.buildPercentage('0.05')),
    F.buildTaxRule('icms', 'general', F.buildPercentage('0.18')),
    F.buildTaxRule(
      'st',
      'general',
      F.buildPercentage('0.18', { baseMultiplier: buildDecimal('1.4678') }),
    ),
  ],
);

const TAX_ON_A_TAX: Tax[] = [
  F.buildTax('vat'),
  F.buildTax('surcharge', {
    relations: [F.buildRelation(TaxRelationKind.baseIs, 'vat')],
  }),
];

const INDIA_FIXTURE: TaxSchedule = F.build({
  taxes: [
    F.buildTax('cgst', {
      relations: [F.buildRelation(TaxRelationKind.replaces, 'igst')],
    }),
    F.buildTax('sgst'),
    F.buildTax('igst'),
  ],
  taxRules: [
    ...['cgst', 'sgst'].map((id: string): TaxRule =>
      F.buildTaxRule(
        id,
        'general',
        F.buildBrackets(TaxBracketMode.whole, 'inr', [
          ['0', '0.025'],
          ['2500.01', '0.09'],
        ]),
        { conditions: [TaxConditionFixtures.withTypeSamePlace] },
      ),
    ),
    F.buildTaxRule(
      'igst',
      'general',
      F.buildBrackets(TaxBracketMode.whole, 'inr', [
        ['0', '0.05'],
        ['2500.01', '0.18'],
      ]),
    ),
  ],
  taxZones: [F.buildTaxZone('zone', [F.buildArea('IN')])],
});

function buildIndianOrder(
  originProvinceCode: string,
  amount: string,
  amountIncludesTax: boolean,
): TaxableOrder {
  return O.buildOrder([O.buildItem('item', amount, { amountIncludesTax })], {
    currencyCode: 'inr',
    deliveries: [
      {
        charges: [],
        destination: {
          ...TaxAddressFixtures.empty,
          countryCode: 'IN',
          provinceCode: 'MH',
        },
        id: 'delivery',
        origin: {
          ...TaxAddressFixtures.empty,
          countryCode: 'IN',
          provinceCode: originProvinceCode,
        },
      },
    ],
  });
}

const DELIVERY_FEE_FIXTURE: TaxSchedule = F.buildForSpain(
  [F.buildTax('fee', { isNeverIncluded: true, scope: TaxScope.order })],
  [
    F.buildTaxRule(
      'fee',
      'deliveries',
      {
        formula: TaxFormulaFixtures.withTypeOrderFee,
        type: TaxTreatmentType.taxed,
      },
      { conditions: [TaxConditionFixtures.withTypeSupplyKind] },
    ),
  ],
);

const NEW_YORK_FIXTURE: TaxSchedule = buildSingleTaxSchedule(
  F.buildBrackets(TaxBracketMode.whole, 'usd', [
    ['0', '0'],
    ['110', '0.04'],
  ]),
);

/** A slice and a rate for the whole price that start at the same threshold. */
const LUXURY_FIXTURE: TaxSchedule = F.buildForSpain(
  [F.buildTax('luxury'), F.buildTax('sales')],
  [
    F.buildTaxRule(
      'luxury',
      'general',
      F.buildBrackets(TaxBracketMode.slice, 'eur', [
        ['0', '0'],
        ['50', '0.1'],
      ]),
    ),
    F.buildTaxRule(
      'sales',
      'general',
      F.buildBrackets(TaxBracketMode.whole, 'eur', [
        ['0', '0'],
        ['50', '0.1'],
      ]),
    ),
  ],
);

/** 10% of the whole price from 50, and another tax from its own threshold. */
function buildTwoThresholdsSchedule(
  threshold: string,
  rate: string,
  properties: Partial<Tax> = {},
): TaxSchedule {
  return F.buildForSpain(
    [F.buildTax('sales'), F.buildTax('city', properties)],
    [
      F.buildTaxRule(
        'sales',
        'general',
        F.buildBrackets(TaxBracketMode.whole, 'eur', [
          ['0', '0'],
          ['50', '0.1'],
        ]),
      ),
      F.buildTaxRule(
        'city',
        'general',
        F.buildBrackets(TaxBracketMode.whole, 'eur', [
          ['0', '0'],
          [threshold, rate],
        ]),
      ),
    ],
  );
}

function buildJapaneseSchedule(level: TaxRoundingLevel): TaxSchedule {
  return F.buildForSpain(
    [F.buildTax('tax', { rounding: { level, mode: TaxRoundingMode.down } })],
    [
      F.buildTaxRule('tax', 'food', F.buildPercentage('0.08'), {
        taxClassIds: ['food'],
      }),
      F.buildTaxRule('tax', 'general', F.buildPercentage('0.1')),
    ],
  );
}

function buildJapaneseOrder(amountIncludesTax: boolean): TaxableOrder {
  return O.buildOrder(
    [
      O.buildItem('rice', '99', { amountIncludesTax, taxClassId: 'food' }),
      O.buildItem('tea', '99', { amountIncludesTax, taxClassId: 'food' }),
      O.buildItem('cup', '105', { amountIncludesTax }),
    ],
    { currencyCode: 'jpy', currencyDecimals: 0 },
  );
}

describe('the hard cases of calculateTaxes', () => {
  describe.each<[string, TaxSchedule, TaxableOrder, Record<string, string[]>]>([
    [
      'an excise by litre inside the base of a tax',
      F.withSpirits,
      O.buildOrder([buildBottle('20', false)]),
      {
        item: [
          '20.00 -> 30.70, excise fixed of 20.00 = 5.37, iva 0.21 of 25.37 = 5.33',
        ],
      },
    ],
    [
      'the same with the taxes included',
      F.withSpirits,
      O.buildOrder([buildBottle('30.70', true)]),
      {
        item: [
          '20.00 -> 30.70, excise fixed of 20.00 = 5.37, iva 0.21 of 25.37 = 5.33',
        ],
      },
    ],
    [
      'fixed taxes above the amount that includes them',
      F.withSpirits,
      O.buildOrder([buildBottle('3', true)]),
      {
        item: [
          '-2.89 -> 3.00, excise fixed of 0.00 = 5.37, iva 0.21 of 2.48 = 0.52',
        ],
      },
    ],
    [
      'an excise without its litres',
      F.withSpirits,
      O.buildOrder([O.buildItem('item', '20', { taxClassId: 'spirits' })]),
      { item: ['missing litres of item'] },
    ],
    [
      'a tax on the amount of another tax',
      F.buildForSpain(TAX_ON_A_TAX, [
        F.buildTaxRule('vat', 'general', F.buildPercentage('0.21')),
        F.buildTaxRule('surcharge', 'general', F.buildPercentage('0.3')),
      ]),
      O.buildOrder([O.buildItem('item', '100')]),
      {
        item: [
          '100.00 -> 127.30, vat 0.21 of 100.00 = 21.00, surcharge 0.3 of 21.00 = 6.30',
        ],
      },
    ],
    [
      'a tax on the amount of another tax that does not apply',
      F.buildForSpain(TAX_ON_A_TAX, [
        F.buildTaxRule('surcharge', 'general', F.buildPercentage('0.3')),
      ]),
      O.buildOrder([O.buildItem('item', '100')]),
      { item: ['100.00 -> 100.00, surcharge 0.3 of 0.00 = 0.00'] },
    ],
    [
      'two taxes without a relation',
      F.buildForSpain(
        [F.buildTax('iva'), F.buildTax('recargo')],
        [
          F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
          F.buildTaxRule('recargo', 'general', F.buildPercentage('0.052')),
        ],
      ),
      O.buildOrder([O.buildItem('item', '100')]),
      {
        item: [
          '100.00 -> 126.20, iva 0.21 of 100.00 = 21.00, recargo 0.052 of 100.00 = 5.20',
        ],
      },
    ],
    [
      'a rate that includes itself, and a relation for consumers',
      BRAZIL_FIXTURE,
      O.buildOrder([O.buildItem('item', '100')], {
        buyer: { ...O.any.buyer, kind: null },
      }),
      {
        item: [
          'consumer: 100.00 -> 128.05, ipi 0.05 of 100.00 = 5.00, icms 0.18 of 128.05 = 23.05',
          'business: 100.00 -> 126.95, ipi 0.05 of 100.00 = 5.00, icms 0.18 of 121.95 = 21.95',
        ],
      },
    ],
    [
      'a marked-up base less another tax',
      SUBSTITUTION_FIXTURE,
      O.buildOrder([O.buildItem('item', '534.04')]),
      {
        item: [
          '534.04 -> 612.76, ipi 0.05 of 534.04 = 26.70, icms 0.18 of 534.04 = 96.13, st 0.18 of 823.06 = 52.02',
        ],
      },
    ],
    [
      'slices of the price for several taxes',
      F.withTennessee,
      O.buildOrder([O.buildItem('item', '2000')], { currencyCode: 'usd' }),
      {
        item: [
          '2000.00 -> 2187.00, state 0.07 of 2000.00 = 140.00, local 0.0225 of 1600.00 = 36.00, local 0 of 400.00 = 0.00, single 0 of 1600.00 = 0.00, single 0.0275 of 400.00 = 11.00',
        ],
      },
    ],
    [
      'a price below its threshold for the whole price',
      NEW_YORK_FIXTURE,
      O.buildOrder(
        [
          O.buildItem('two shirts', '219.98', { quantity: buildDecimal('2') }),
          O.buildItem('jacket', '110'),
        ],
        { currencyCode: 'usd' },
      ),
      {
        jacket: ['110.00 -> 114.40, tax 0.04 of 110.00 = 4.40'],
        'two shirts': ['219.98 -> 219.98, tax 0 of 219.98 = 0.00'],
      },
    ],
    [
      'a sale inside a state',
      INDIA_FIXTURE,
      buildIndianOrder('MH', '2000', false),
      {
        item: [
          '2000.00 -> 2100.00, cgst 0.025 of 2000.00 = 50.00, sgst 0.025 of 2000.00 = 50.00',
        ],
      },
    ],
    [
      'a sale between states',
      INDIA_FIXTURE,
      buildIndianOrder('KA', '3000', false),
      { item: ['3000.00 -> 3540.00, igst 0.18 of 3000.00 = 540.00'] },
    ],
    [
      'an amount that no net amount gives',
      INDIA_FIXTURE,
      buildIndianOrder('KA', '2800', true),
      {
        item: [
          '2372.88 -> 2800.00, igst 0.18 of 2372.88 = 427.12 (no_exact_net_amount)',
        ],
      },
    ],
    [
      'an amount that no net amount gives, and a slice from the same threshold',
      LUXURY_FIXTURE,
      O.buildOrder([O.buildItem('item', '50.50', { amountIncludesTax: true })]),
      {
        item: [
          '45.91 -> 50.50, luxury 0 of 45.91 = 0.00, sales 0.1 of 45.91 = 4.59 (no_exact_net_amount)',
        ],
      },
    ],
    [
      'an amount that no net amount gives, and a lower threshold that it does not reach',
      buildTwoThresholdsSchedule('48', '0.02'),
      O.buildOrder([O.buildItem('item', '52', { amountIncludesTax: true })]),
      {
        item: [
          '47.27 -> 52.00, sales 0.1 of 47.27 = 4.73, city 0 of 47.27 = 0.00 (no_exact_net_amount)',
        ],
      },
    ],
    [
      'an amount that jumps over two thresholds, one after the other',
      buildTwoThresholdsSchedule('48', '0.02'),
      O.buildOrder([O.buildItem('item', '53', { amountIncludesTax: true })]),
      {
        item: [
          '47.32 -> 53.00, sales 0.1 of 47.32 = 4.73, city 0.02 of 47.32 = 0.95 (no_exact_net_amount)',
        ],
      },
    ],
    [
      'an amount that jumps over the same threshold of two taxes',
      buildTwoThresholdsSchedule('50', '0.02'),
      O.buildOrder([O.buildItem('item', '52', { amountIncludesTax: true })]),
      {
        item: [
          '46.43 -> 52.00, sales 0.1 of 46.43 = 4.64, city 0.02 of 46.43 = 0.93 (no_exact_net_amount)',
        ],
      },
    ],
    [
      'an amount that no net amount gives, and a lower threshold of a tax that is never included',
      buildTwoThresholdsSchedule('48', '0.02', { isNeverIncluded: true }),
      O.buildOrder([O.buildItem('item', '52', { amountIncludesTax: true })]),
      {
        item: [
          '47.27 -> 52.00, sales 0.1 of 47.27 = 4.73, city 0 of 47.27 = 0.00 (no_exact_net_amount)',
        ],
      },
    ],
    [
      'an amount that no net amount gives, and a threshold on a base that jumps with it',
      buildTwoThresholdsSchedule('54', '0.05', {
        relations: [F.buildRelation(TaxRelationKind.baseIncludes, 'sales')],
      }),
      O.buildOrder([O.buildItem('item', '53.50', { amountIncludesTax: true })]),
      {
        item: [
          '48.64 -> 53.50, sales 0.1 of 48.64 = 4.86, city 0 of 53.50 = 0.00 (no_exact_net_amount)',
        ],
      },
    ],
    [
      'a second-hand item sold at a profit',
      F.withMargin,
      O.buildOrder([buildUsedItem('221', '100')]),
      { item: ['200.00 -> 221.00, iva 0.21 of 100.00 = 21.00'] },
    ],
    [
      'a second-hand item sold at a loss',
      F.withMargin,
      O.buildOrder([buildUsedItem('80', '100')]),
      { item: ['80.00 -> 80.00, iva 0.21 of 0.00 = 0.00'] },
    ],
    [
      'a new item where second-hand ones pay on the margin',
      F.withMargin,
      O.buildOrder([O.buildItem('item', '121', { amountIncludesTax: true })]),
      { item: ['100.00 -> 121.00, iva 0.21 of 100.00 = 21.00'] },
    ],
    [
      'a fee for the deliveries of an order',
      DELIVERY_FEE_FIXTURE,
      O.buildOrder([O.buildItem('a', '10'), O.buildItem('b', '20')], {
        currencyCode: 'usd',
      }),
      {
        a: ['10.00 -> 10.00'],
        b: ['20.00 -> 20.00'],
        fee: ['0.00 -> 0.31, fee fixed of 0.00 = 0.31'],
      },
    ],
    [
      'a fee for deliveries and an order with only a download',
      DELIVERY_FEE_FIXTURE,
      O.buildOrder(
        [
          O.buildItem('download', '10', {
            supply: { type: TaxSupplyKind.remote },
          }),
        ],
        { currencyCode: 'usd' },
      ),
      { download: ['10.00 -> 10.00'] },
    ],
    [
      'an order amount below the limit of a rule',
      buildSingleTaxSchedule(F.buildPercentage('0.2'), [
        TaxConditionFixtures.withTypeOrderAmount,
      ]),
      O.buildOrder([O.buildItem('item', '149.99')]),
      { item: ['149.99 -> 179.99, tax 0.2 of 149.99 = 30.00'] },
    ],
    [
      'an order amount at the limit of a rule',
      buildSingleTaxSchedule(F.buildPercentage('0.2'), [
        TaxConditionFixtures.withTypeOrderAmount,
      ]),
      O.buildOrder([O.buildItem('item', '150')]),
      { item: ['150.00 -> 150.00'] },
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

  describe('having a tax that the buyer withholds', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeTaxTotals(
          calculateTaxes(
            O.buildOrder([O.buildItem('item', '1000')]),
            F.buildForSpain(
              [
                F.buildTax('iva'),
                F.buildTax('irpf', { effect: TaxEffect.withhold }),
              ],
              [
                F.buildTaxRule('iva', 'general', F.buildPercentage('0.21')),
                F.buildTaxRule('irpf', 'general', F.buildPercentage('0.15')),
              ],
            ),
          ),
        );
      });

      it('should subtract it from the payable amount only', () => {
        expect(result).toStrictEqual(['1000.00', '1210.00', '1060.00']);
      });
    });
  });

  describe.each<[TaxRoundingLevel, boolean, string[]]>([
    [TaxRoundingLevel.line, false, ['303', '327', '327']],
    [TaxRoundingLevel.order, false, ['303', '328', '328']],
    [TaxRoundingLevel.order, true, ['280', '303', '303']],
  ])(
    'having a tax that rounds by %s, and amounts that include tax: %s',
    (
      levelFixture: TaxRoundingLevel,
      amountIncludesTax: boolean,
      expected: string[],
    ) => {
      describe('when called', () => {
        let result: TaxCalculation;

        beforeAll(() => {
          result = calculateTaxes(
            buildJapaneseOrder(amountIncludesTax),
            buildJapaneseSchedule(levelFixture),
          );
        });

        it('should return the totals', () => {
          expect(describeTaxTotals(result)).toStrictEqual(expected);
        });

        it('should return lines that add up to them', () => {
          expect(
            result.lines
              .flatMap(
                ({ options }: TaxedLine): readonly TaxOption[] => options,
              )
              .reduce(
                (sum: bigint, { grossAmount }: TaxOption): bigint =>
                  sum + grossAmount.value,
                0n,
              ),
          ).toBe(result.totals?.grossAmount.value);
        });
      });
    },
  );

  describe('having an amount in another currency than the order', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          calculateTaxes(
            O.buildOrder([O.buildItem('item', '110')]),
            NEW_YORK_FIXTURE,
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw a TaxCurrencyMismatchError', () => {
        expect(TaxCurrencyMismatchError.is(result)).toBe(true);
      });
    });
  });

  describe.each<[string, TaxSchedule, string, Partial<TaxableItem>]>([
    [
      'an excise and a tax on it',
      F.withSpirits,
      'eur',
      {
        attributes: O.buildNumberAttribute('litres', '0.56'),
        taxClassId: 'spirits',
      },
    ],
    ['slices of the price', F.withTennessee, 'usd', {}],
    [
      'a tax on the margin',
      F.withMargin,
      'eur',
      { attributes: O.buildNumberAttribute('purchase_cost', '100') },
    ],
    [
      'a rate that jumps',
      NEW_YORK_FIXTURE,
      'usd',
      { quantity: buildDecimal('3') },
    ],
  ])(
    'having amounts that include %s',
    (
      _: string,
      scheduleFixture: TaxSchedule,
      currencyCodeFixture: string,
      itemFixture: Partial<TaxableItem>,
    ) => {
      describe('when called with each one', () => {
        let result: string[];

        beforeAll(() => {
          result = Array.from(
            { length: 8500 },
            (_: unknown, index: number): bigint => BigInt(index * 7),
          ).flatMap((value: bigint): string[] => {
            const { lines }: TaxCalculation = calculateTaxes(
              O.buildOrder(
                [
                  {
                    ...O.anyItem,
                    ...itemFixture,
                    amount: { decimals: 2, value },
                    amountIncludesTax: true,
                  },
                ],
                { currencyCode: currencyCodeFixture },
              ),
              scheduleFixture,
            );

            return lines
              .flatMap(
                ({ options }: TaxedLine): readonly TaxOption[] => options,
              )
              .filter(
                ({ grossAmount, netAmount, taxes }: TaxOption): boolean =>
                  grossAmount.value !== value ||
                  taxes.reduce(
                    (sum: bigint, { amount }: AppliedTax): bigint =>
                      sum + amount.value,
                    netAmount.value,
                  ) !== value,
              )
              .map((): string => value.toString());
          });
        });

        it('should keep every amount', () => {
          expect(result).toStrictEqual([]);
        });
      });
    },
  );
});
