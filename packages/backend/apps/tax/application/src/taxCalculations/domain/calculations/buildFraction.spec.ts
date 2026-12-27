import { beforeAll, describe, expect, it } from 'vitest';

import { type Fraction } from '../models/Fraction.js';
import { buildFraction } from './buildFraction.js';

describe(buildFraction, () => {
  describe.each<[string, bigint, bigint, Fraction]>([
    ['a reducible fraction', 6n, 4n, { denominator: 2n, numerator: 3n }],
    ['a negative denominator', 1n, -2n, { denominator: 2n, numerator: -1n }],
    ['zero', 0n, 5n, { denominator: 1n, numerator: 0n }],
  ])(
    'having %s',
    (
      _: string,
      numeratorFixture: bigint,
      denominatorFixture: bigint,
      expected: Fraction,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildFraction(numeratorFixture, denominatorFixture);
        });

        it('should return it in lowest terms', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
