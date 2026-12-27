import { beforeAll, describe, expect, it } from 'vitest';

import {
  TaxBracketMode,
  TaxFormulaType,
  TaxRateType,
  type TaxTreatment,
  TaxTreatmentType,
  UntaxedCategory,
} from '@pimiento/backend-tax-application';
import { TaxTreatment as TaxTreatmentMessage } from '@pimiento/backend-tax-grpc';

import { TaxMessageInvalidError } from '../../../../messages/adapter/grpc/models/TaxMessageInvalidError.js';
import { buildTaxTreatmentMessage } from './buildTaxTreatmentMessage.js';
import { readTaxTreatment } from './readTaxTreatment.js';

describe.each<[string, TaxTreatment]>([
  ['that follows items', { type: TaxTreatmentType.followItems }],
  [
    'without tax',
    {
      category: UntaxedCategory.reverseCharge,
      reason: null,
      reasonCode: null,
      type: TaxTreatmentType.untaxed,
    },
  ],
  [
    'with an order fee',
    {
      formula: {
        amount: { decimals: 2, value: 21n },
        currencyCode: 'usd',
        type: TaxFormulaType.orderFee,
      },
      type: TaxTreatmentType.taxed,
    },
  ],
  [
    'with an amount per unit',
    {
      formula: {
        amount: { decimals: 2, value: 21n },
        currencyCode: 'eur',
        type: TaxFormulaType.unit,
        unitsAttributeKey: null,
      },
      type: TaxTreatmentType.taxed,
    },
  ],
  [
    'with an amount per unit of an attribute',
    {
      formula: {
        amount: { decimals: 2, value: 21n },
        currencyCode: 'eur',
        type: TaxFormulaType.unit,
        unitsAttributeKey: 'litres',
      },
      type: TaxTreatmentType.taxed,
    },
  ],
  [
    'with a flat rate',
    {
      formula: {
        baseMultiplier: null,
        deductionAttributeKey: null,
        rate: { rate: { decimals: 2, value: 21n }, type: TaxRateType.flat },
        rateIncludesItself: true,
        type: TaxFormulaType.percentage,
      },
      type: TaxTreatmentType.taxed,
    },
  ],
  [
    'with brackets',
    {
      formula: {
        baseMultiplier: { decimals: 2, value: 21n },
        deductionAttributeKey: 'cost',
        rate: {
          brackets: [
            {
              from: { decimals: 0, value: 0n },
              rate: { decimals: 2, value: 21n },
            },
          ],
          currencyCode: 'usd',
          mode: TaxBracketMode.slice,
          type: TaxRateType.brackets,
        },
        rateIncludesItself: false,
        type: TaxFormulaType.percentage,
      },
      type: TaxTreatmentType.taxed,
    },
  ],
])('having a treatment %s', (_: string, treatmentFixture: TaxTreatment) => {
  describe('when sent and read', () => {
    let result: unknown;

    beforeAll(() => {
      result = readTaxTreatment(
        TaxTreatmentMessage.decode(
          TaxTreatmentMessage.encode(
            buildTaxTreatmentMessage(treatmentFixture),
          ).finish(),
        ),
      );
    });

    it('should be the same treatment', () => {
      expect(result).toStrictEqual(treatmentFixture);
    });
  });
});

describe(readTaxTreatment, () => {
  describe.each<[string, TaxTreatmentMessage | undefined]>([
    ['no treatment', undefined],
    [
      'a taxed treatment without a formula',
      { treatment: { $case: 'taxed', taxed: {} } },
    ],
    [
      'a percentage without a rate',
      {
        treatment: {
          $case: 'taxed',
          taxed: {
            formula: {
              $case: 'percentage',
              percentage: { rateIncludesItself: false },
            },
          },
        },
      },
    ],
    [
      'a unit without an amount',
      {
        treatment: {
          $case: 'taxed',
          taxed: { formula: { $case: 'unit', unit: { currencyCode: 'eur' } } },
        },
      },
    ],
    [
      'an order fee without an amount',
      {
        treatment: {
          $case: 'taxed',
          taxed: {
            formula: { $case: 'orderFee', orderFee: { currencyCode: 'eur' } },
          },
        },
      },
    ],
  ])(
    'having %s',
    (_: string, messageFixture: TaxTreatmentMessage | undefined) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(() => {
          try {
            readTaxTreatment(messageFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxMessageInvalidError', () => {
          expect(TaxMessageInvalidError.is(thrown)).toBe(true);
        });
      });
    },
  );
});
