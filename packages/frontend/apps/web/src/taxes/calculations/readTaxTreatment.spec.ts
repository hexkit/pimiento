import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxTreatment } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.ts';
import { readTaxTreatment } from './readTaxTreatment.ts';

describe(readTaxTreatment, () => {
  describe.each<[string, FormData, TaxTreatment | undefined]>([
    [
      'a percentage',
      FormDataFixtures.withFields([
        ['treatment.kind', 'percentage'],
        ['treatment.rate', '5.2'],
      ]),
      TaxTreatmentFixtures.percentage,
    ],
    [
      'a percentage of part of the price',
      FormDataFixtures.withFields([
        ['treatment.kind', 'percentage'],
        ['treatment.rate', '21'],
        ['treatment.baseMultiplier', '50'],
        ['treatment.deductionAttributeKey', 'purchase_cost'],
        ['treatment.rateIncludesItself', 'true'],
      ]),
      TaxTreatmentFixtures.percentageOfPart,
    ],
    [
      'an invalid rate',
      FormDataFixtures.withFields([
        ['treatment.kind', 'percentage'],
        ['treatment.rate', 'x'],
      ]),
      undefined,
    ],
    [
      'an invalid part of the price',
      FormDataFixtures.withFields([
        ['treatment.kind', 'percentage'],
        ['treatment.rate', '21'],
        ['treatment.baseMultiplier', 'x'],
      ]),
      undefined,
    ],
    [
      'brackets',
      FormDataFixtures.withFields([
        ['treatment.kind', 'brackets'],
        ['treatment.bracketMode', 'slice'],
        ['treatment.currencyCode', 'eur'],
        ['treatment.brackets.keys', '0'],
        ['treatment.brackets.keys', '1'],
        ['treatment.brackets.0.from', '0'],
        ['treatment.brackets.0.rate', '0'],
        ['treatment.brackets.1.from', '110.00'],
        ['treatment.brackets.1.rate', '4'],
      ]),
      TaxTreatmentFixtures.brackets,
    ],
    [
      'no brackets',
      FormDataFixtures.withFields([
        ['treatment.kind', 'brackets'],
        ['treatment.bracketMode', 'slice'],
      ]),
      undefined,
    ],
    [
      'an invalid bracket',
      FormDataFixtures.withFields([
        ['treatment.kind', 'brackets'],
        ['treatment.bracketMode', 'slice'],
        ['treatment.brackets.keys', '0'],
      ]),
      undefined,
    ],
    [
      'brackets without a mode',
      FormDataFixtures.withFields([
        ['treatment.kind', 'brackets'],
        ['treatment.brackets.keys', '0'],
        ['treatment.brackets.0.from', '0'],
        ['treatment.brackets.0.rate', '0'],
      ]),
      undefined,
    ],
    [
      'an amount for each unit',
      FormDataFixtures.withFields([
        ['treatment.kind', 'unit'],
        ['treatment.amount', '0.05'],
        ['treatment.currencyCode', 'eur'],
      ]),
      TaxTreatmentFixtures.unit,
    ],
    [
      'an amount for each unit of a detail',
      FormDataFixtures.withFields([
        ['treatment.kind', 'unit'],
        ['treatment.amount', '0.05'],
        ['treatment.currencyCode', 'eur'],
        ['treatment.unitsAttributeKey', 'alcohol_litres'],
      ]),
      TaxTreatmentFixtures.unitWithAttribute,
    ],
    [
      'an invalid amount',
      FormDataFixtures.withFields([
        ['treatment.kind', 'unit'],
        ['treatment.amount', 'x'],
      ]),
      undefined,
    ],
    [
      'a fixed fee',
      FormDataFixtures.withFields([
        ['treatment.kind', 'order-fee'],
        ['treatment.amount', '0.31'],
        ['treatment.currencyCode', 'eur'],
      ]),
      TaxTreatmentFixtures.orderFee,
    ],
    [
      'no tax',
      FormDataFixtures.withFields([
        ['treatment.kind', 'untaxed'],
        ['treatment.category', 'intra-community'],
        ['treatment.reason', 'Intra-community supply'],
        ['treatment.reasonCode', 'VATEX-EU-IC'],
      ]),
      TaxTreatmentFixtures.untaxed,
    ],
    [
      'no tax without a reason',
      FormDataFixtures.withFields([
        ['treatment.kind', 'untaxed'],
        ['treatment.category', 'exempt'],
      ]),
      TaxTreatmentFixtures.untaxedWithoutReason,
    ],
    [
      'no tax without a category',
      FormDataFixtures.withFields([['treatment.kind', 'untaxed']]),
      undefined,
    ],
    [
      'the same as the items',
      FormDataFixtures.withFields([['treatment.kind', 'follow-items']]),
      TaxTreatmentFixtures.followItems,
    ],
    ['no kind', FormDataFixtures.withFields([]), undefined],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: TaxTreatment | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxTreatment(inputFixture);
        });

        it('should return the treatment', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
