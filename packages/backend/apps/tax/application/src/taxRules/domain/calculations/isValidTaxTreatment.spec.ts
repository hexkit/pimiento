import { beforeAll, describe, expect, it } from 'vitest';

import { TaxScope } from '../../../taxes/domain/models/TaxScope.js';
import { TaxFormulaFixtures } from '../fixtures/TaxFormulaFixtures.js';
import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.js';
import { type TaxTreatment } from '../models/TaxTreatment.js';
import { TaxTreatmentType } from '../models/TaxTreatmentType.js';
import { isValidTaxTreatment } from './isValidTaxTreatment.js';

describe(isValidTaxTreatment, () => {
  describe.each<[string, TaxTreatment, TaxScope, boolean]>([
    [
      'a percentage of a line tax',
      TaxTreatmentFixtures.withTypeTaxed,
      TaxScope.line,
      true,
    ],
    [
      'a percentage of an order tax',
      TaxTreatmentFixtures.withTypeTaxed,
      TaxScope.order,
      false,
    ],
    [
      'an order fee of an order tax',
      TaxTreatmentFixtures.withTypeTaxedAndOrderFee,
      TaxScope.order,
      true,
    ],
    [
      'an order fee of a line tax',
      TaxTreatmentFixtures.withTypeTaxedAndOrderFee,
      TaxScope.line,
      false,
    ],
    [
      'an invalid formula',
      {
        formula: { ...TaxFormulaFixtures.withTypeUnit, currencyCode: '' },
        type: TaxTreatmentType.taxed,
      },
      TaxScope.line,
      false,
    ],
    [
      'shipping that follows the items, of a line tax',
      TaxTreatmentFixtures.withTypeFollowItems,
      TaxScope.line,
      true,
    ],
    [
      'shipping that follows the items, of an order tax',
      TaxTreatmentFixtures.withTypeFollowItems,
      TaxScope.order,
      false,
    ],
    [
      'an untaxed line',
      TaxTreatmentFixtures.withTypeUntaxed,
      TaxScope.line,
      true,
    ],
    [
      'an untaxed order',
      TaxTreatmentFixtures.withTypeUntaxed,
      TaxScope.order,
      true,
    ],
    [
      'a reason that cannot be stored',
      { ...TaxTreatmentFixtures.withTypeUntaxed, reason: '\0' },
      TaxScope.line,
      false,
    ],
  ])(
    'having %s',
    (
      _: string,
      treatmentFixture: TaxTreatment,
      scopeFixture: TaxScope,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxTreatment(treatmentFixture, scopeFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
