import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRoundingMode } from '../../../taxes/domain/models/TaxRoundingMode.js';
import { roundFraction } from './roundFraction.js';

describe(roundFraction, () => {
  describe.each<[TaxRoundingMode, [bigint, bigint][]]>([
    [
      TaxRoundingMode.down,
      [
        [1234n, 12n],
        [1250n, 12n],
        [1350n, 13n],
        [1299n, 12n],
        [1200n, 12n],
        [-1250n, -12n],
      ],
    ],
    [
      TaxRoundingMode.halfEven,
      [
        [1234n, 12n],
        [1250n, 12n],
        [1350n, 14n],
        [1251n, 13n],
        [1200n, 12n],
        [-1350n, -14n],
      ],
    ],
    [
      TaxRoundingMode.halfUp,
      [
        [1249n, 12n],
        [1250n, 13n],
        [1350n, 14n],
        [1200n, 12n],
        [-1250n, -13n],
      ],
    ],
    [
      TaxRoundingMode.up,
      [
        [1201n, 13n],
        [1200n, 12n],
        [-1201n, -13n],
      ],
    ],
  ])(
    'having the mode %s',
    (modeFixture: TaxRoundingMode, cases: [bigint, bigint][]) => {
      describe.each<[bigint, bigint]>(cases)(
        'having %s thousandths',
        (numeratorFixture: bigint, expected: bigint) => {
          describe('when called with one decimal', () => {
            let result: unknown;

            beforeAll(() => {
              result = roundFraction(
                { denominator: 1000n, numerator: numeratorFixture },
                1,
                modeFixture,
              );
            });

            it(`should return ${String(expected)} tenths`, () => {
              expect(result).toStrictEqual({ decimals: 1, value: expected });
            });
          });
        },
      );
    },
  );
});
