import { beforeAll, describe, expect, it } from 'vitest';

import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type TaxNumberRange } from '../models/TaxNumberRange.js';
import { isValidTaxNumberRange } from './isValidTaxNumberRange.js';

const ONE_FIXTURE: Decimal = { decimals: 0, value: 1n };
const TWO_FIXTURE: Decimal = { decimals: 0, value: 2n };
const NEGATIVE_FIXTURE: Decimal = { decimals: 0, value: -1n };

describe(isValidTaxNumberRange, () => {
  describe.each<[string, TaxNumberRange, boolean]>([
    ['both ends', { from: ONE_FIXTURE, to: TWO_FIXTURE }, true],
    ['only a start', { from: ONE_FIXTURE, to: null }, true],
    ['only an end', { from: null, to: ONE_FIXTURE }, true],
    ['no end', { from: null, to: null }, false],
    ['equal ends', { from: ONE_FIXTURE, to: ONE_FIXTURE }, false],
    ['ends out of order', { from: TWO_FIXTURE, to: ONE_FIXTURE }, false],
    ['a malformed start', { from: NEGATIVE_FIXTURE, to: null }, false],
    ['a malformed end', { from: null, to: NEGATIVE_FIXTURE }, false],
  ])(
    'having %s',
    (_: string, rangeFixture: TaxNumberRange, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidTaxNumberRange(rangeFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
