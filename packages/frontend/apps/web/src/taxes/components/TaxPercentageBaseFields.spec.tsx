import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxPercentageFormula } from '@pimiento/backend-http';
import { cleanup, render } from '@testing-library/react';

import { TaxPercentageBaseFields } from './TaxPercentageBaseFields.tsx';

const FORMULA_FIXTURE: TaxPercentageFormula = {
  baseMultiplier: null,
  deductionAttributeKey: null,
  rate: { rate: { decimals: 2, value: 21 }, type: 'flat' },
  rateIncludesItself: false,
  type: 'percentage',
};

describe(TaxPercentageBaseFields, () => {
  describe.each<[string, TaxPercentageFormula | undefined, boolean]>([
    ['no formula', undefined, false],
    ['a formula of the whole price', FORMULA_FIXTURE, false],
    [
      'a formula of part of the price',
      { ...FORMULA_FIXTURE, baseMultiplier: { decimals: 1, value: 5 } },
      true,
    ],
    [
      'a formula with an amount to subtract',
      { ...FORMULA_FIXTURE, deductionAttributeKey: 'purchase_cost' },
      true,
    ],
    [
      'a formula with a rate that includes itself',
      { ...FORMULA_FIXTURE, rateIncludesItself: true },
      true,
    ],
  ])(
    'having %s',
    (
      _: string,
      formulaFixture: TaxPercentageFormula | undefined,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let container: HTMLElement;

        beforeAll(() => {
          ({ container } = render(
            <TaxPercentageBaseFields formula={formulaFixture} />,
          ));
        });

        afterAll(() => {
          cleanup();
        });

        it('should open only when something is set', () => {
          expect(container.querySelector('details')?.open).toBe(expected);
        });
      });
    },
  );
});
