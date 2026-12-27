import { beforeAll, describe, expect, it } from 'vitest';

import { buildFraction } from './buildFraction.js';
import { isInNetAmountRange } from './isInNetAmountRange.js';

describe(isInNetAmountRange, () => {
  describe.each<[string, bigint | null, bigint | null, bigint, boolean]>([
    ['the start', 1n, 5n, 1n, true],
    ['the end', 1n, 5n, 5n, false],
    ['an amount before the start', 1n, 5n, 0n, false],
    ['an amount in an open range', null, null, -9n, true],
  ])(
    'having %s',
    (
      _: string,
      fromFixture: bigint | null,
      toFixture: bigint | null,
      netAmountFixture: bigint,
      expected: boolean,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isInNetAmountRange(
            {
              from: fromFixture === null ? null : buildFraction(fromFixture),
              to: toFixture === null ? null : buildFraction(toFixture),
            },
            buildFraction(netAmountFixture),
          );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
