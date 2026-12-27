import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRuleValidity } from '../models/TaxRuleValidity.js';
import { isValidTaxRuleValidity } from './isValidTaxRuleValidity.js';

describe(isValidTaxRuleValidity, () => {
  describe.each<[string, TaxRuleValidity, boolean]>([
    ['no dates', { from: null, to: null }, true],
    ['a first date', { from: '2026-08-07', to: null }, true],
    ['a last date', { from: null, to: '2026-08-10' }, true],
    ['both dates', { from: '2026-08-07', to: '2026-08-10' }, true],
    ['the same date twice', { from: '2026-08-07', to: '2026-08-07' }, false],
    ['dates out of order', { from: '2026-08-10', to: '2026-08-07' }, false],
    [
      'a first date that does not exist',
      { from: '2026-02-30', to: null },
      false,
    ],
    [
      'a last date that does not exist',
      { from: null, to: '2026-02-30' },
      false,
    ],
  ])(
    'having %s',
    (_: string, validityFixture: TaxRuleValidity, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxRuleValidity(validityFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
