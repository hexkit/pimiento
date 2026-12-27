import { beforeAll, describe, expect, it } from 'vitest';

import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type Fraction } from '../models/Fraction.js';
import { allocateDecimal } from './allocateDecimal.js';

function buildWeights(weights: bigint[]): Fraction[] {
  return weights.map((numerator: bigint): Fraction => ({
    denominator: 7n,
    numerator,
  }));
}

describe(allocateDecimal, () => {
  describe.each<[string, bigint, bigint[], bigint[]]>([
    ['one weight', 100n, [3n], [100n]],
    ['weights that divide the total', 100n, [1n, 3n], [25n, 75n]],
    ['equal remainders', 100n, [1n, 1n, 1n], [34n, 33n, 33n]],
    ['the largest remainder last', 10n, [1n, 1n, 4n], [2n, 2n, 6n]],
    ['a weight of zero', 5n, [0n, 1n, 1n], [0n, 3n, 2n]],
    ['only weights of zero', 5n, [0n, 0n], [3n, 2n]],
    ['a total of zero', 0n, [1n, 2n], [0n, 0n]],
    ['no weights', 0n, [], []],
  ])(
    'having %s',
    (
      _: string,
      totalFixture: bigint,
      weightsFixture: bigint[],
      expected: bigint[],
    ) => {
      describe('when called', () => {
        let result: Decimal[];

        beforeAll(() => {
          result = allocateDecimal(
            { decimals: 2, value: totalFixture },
            buildWeights(weightsFixture),
          );
        });

        it('should return parts that add up to the total', () => {
          expect(result).toStrictEqual(
            expected.map((value: bigint): Decimal => ({ decimals: 2, value })),
          );
        });
      });
    },
  );
});
