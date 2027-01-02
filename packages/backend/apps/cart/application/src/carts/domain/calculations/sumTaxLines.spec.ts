import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFixtures } from '../../../taxes/application/fixtures/TaxFixtures.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxEffect } from '../../../taxes/domain/models/TaxEffect.js';
import { type TaxLine } from '../../../taxes/domain/models/TaxLine.js';
import { UntaxedCategory } from '../../../taxes/domain/models/UntaxedCategory.js';
import { type UntaxedTreatment } from '../../../taxes/domain/models/UntaxedTreatment.js';
import { sumTaxLines } from './sumTaxLines.js';

const EXEMPT_FIXTURE: UntaxedTreatment = {
  category: UntaxedCategory.exempt,
  reason: null,
  reasonCode: null,
};

describe(sumTaxLines, () => {
  describe('having no lines', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = sumTaxLines([]);
      });

      it('should return no taxes', () => {
        expect(result).toStrictEqual([]);
      });
    });
  });

  describe('having two lines with the same tax and rate', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = sumTaxLines([
          TaxFixtures.anyItemLine,
          TaxFixtures.anyShippingMethodLine,
        ]);
      });

      it('should return their sum', () => {
        expect(result).toStrictEqual([TaxFixtures.any]);
      });
    });
  });

  describe.each<[string, Partial<TaxLine>]>([
    ['another rate', { rate: { decimals: 2, value: 4n } }],
    ['a fixed amount', { rate: null }],
    ['an exemption', { rate: null, untaxed: EXEMPT_FIXTURE }],
    ['another tax with the same name', { taxId: 'other' }],
    ['another effect', { effect: TaxEffect.withhold }],
    ['prices without it', { isIncluded: false }],
  ])('having two lines, one with %s', (_: string, other: Partial<TaxLine>) => {
    describe('when called', () => {
      let result: Tax[];

      beforeAll(() => {
        result = sumTaxLines([
          TaxFixtures.anyItemLine,
          { ...TaxFixtures.anyItemLine, ...other },
        ]);
      });

      it('should return two taxes', () => {
        expect(result).toHaveLength(2);
      });
    });
  });

  describe('having two exemptions with different reasons', () => {
    describe('when called', () => {
      let result: Tax[];

      beforeAll(() => {
        result = sumTaxLines(
          ['VATEX-EU-132', 'VATEX-EU-143'].map(
            (reasonCode: string): TaxLine => ({
              ...TaxFixtures.anyItemLine,
              rate: null,
              untaxed: { ...EXEMPT_FIXTURE, reasonCode },
            }),
          ),
        );
      });

      it('should return both', () => {
        expect(
          result.map(
            ({ untaxed }: Tax): string | null | undefined =>
              untaxed?.reasonCode,
          ),
        ).toStrictEqual(['VATEX-EU-132', 'VATEX-EU-143']);
      });
    });
  });

  describe('having the same lines in two orders', () => {
    describe('when called with both', () => {
      let results: Tax[][];

      beforeAll(() => {
        const taxLines: TaxLine[] = [
          { ...TaxFixtures.anyItemLine, name: 'VAT' },
          { ...TaxFixtures.anyItemLine, name: 'Recargo', taxId: 'other' },
          TaxFixtures.anyShippingMethodLine,
        ];

        results = [taxLines, [...taxLines].reverse()].map(sumTaxLines);
      });

      it('should return the taxes in the same order, by name', () => {
        expect(results[0]?.map(({ name }: Tax): string => name)).toStrictEqual([
          'IVA',
          'Recargo',
          'VAT',
        ]);
        expect(results[1]).toStrictEqual(results[0]);
      });
    });
  });
});
