import { beforeAll, describe, expect, it } from 'vitest';

import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxNumberRange } from '../../../taxConditions/domain/models/TaxNumberRange.js';
import { buildFraction } from './buildFraction.js';
import { isInTaxNumberRange } from './isInTaxNumberRange.js';

const ONE_FIXTURE: Decimal = { decimals: 0, value: 1n };
const TWO_FIXTURE: Decimal = { decimals: 0, value: 2n };

describe(isInTaxNumberRange, () => {
  describe.each<[string, TaxNumberRange, bigint, boolean]>([
    ['the start', { from: ONE_FIXTURE, to: TWO_FIXTURE }, 10n, true],
    ['a number inside', { from: ONE_FIXTURE, to: TWO_FIXTURE }, 19n, true],
    ['the end', { from: ONE_FIXTURE, to: TWO_FIXTURE }, 20n, false],
    ['a number before', { from: ONE_FIXTURE, to: TWO_FIXTURE }, 9n, false],
    ['a number after an open end', { from: ONE_FIXTURE, to: null }, 99n, true],
    [
      'a number before an open start',
      { from: null, to: ONE_FIXTURE },
      0n,
      true,
    ],
  ])(
    'having %s',
    (
      _: string,
      rangeFixture: TaxNumberRange,
      tenthsFixture: bigint,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isInTaxNumberRange(
            rangeFixture,
            buildFraction(tenthsFixture, 10n),
          );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
