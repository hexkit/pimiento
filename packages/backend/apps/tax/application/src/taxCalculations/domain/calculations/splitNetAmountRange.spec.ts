import { beforeAll, describe, expect, it } from 'vitest';

import { type Fraction } from '../models/Fraction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { buildFraction } from './buildFraction.js';
import { splitNetAmountRange } from './splitNetAmountRange.js';

function buildRange(from: bigint | null, to: bigint | null): NetAmountRange {
  return {
    from: from === null ? null : buildFraction(from),
    to: to === null ? null : buildFraction(to),
  };
}

function buildFunction(slope: bigint, intercept: bigint): LinearFunction {
  return { intercept: buildFraction(intercept), slope: buildFraction(slope) };
}

describe(splitNetAmountRange, () => {
  describe.each<
    [string, NetAmountRange, LinearFunction, bigint[], NetAmountRange[]]
  >([
    [
      'a rising function',
      buildRange(null, null),
      buildFunction(2n, 10n),
      [0n, 20n],
      [buildRange(null, -5n), buildRange(-5n, 5n), buildRange(5n, null)],
    ],
    [
      'a falling function',
      buildRange(null, null),
      buildFunction(-1n, 0n),
      [0n, 20n],
      [buildRange(null, -20n), buildRange(-20n, 0n), buildRange(0n, null)],
    ],
    [
      'thresholds that are reached outside or at the ends of the range',
      buildRange(0n, 10n),
      buildFunction(1n, 0n),
      [-5n, 0n, 10n, 15n],
      [buildRange(0n, 10n)],
    ],
    [
      'a constant',
      buildRange(null, null),
      buildFunction(0n, 7n),
      [7n],
      [buildRange(null, null)],
    ],
  ])(
    'having %s',
    (
      _: string,
      rangeFixture: NetAmountRange,
      functionFixture: LinearFunction,
      thresholdsFixture: bigint[],
      expected: NetAmountRange[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = splitNetAmountRange(
            rangeFixture,
            functionFixture,
            thresholdsFixture.map((threshold: bigint): Fraction =>
              buildFraction(threshold),
            ),
          );
        });

        it('should cut the range at the thresholds inside', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
