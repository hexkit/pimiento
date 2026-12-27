import { beforeAll, describe, expect, it } from 'vitest';

import { type Fraction } from '../models/Fraction.js';
import { addFractions } from './addFractions.js';
import { divideFractions } from './divideFractions.js';
import { multiplyFractions } from './multiplyFractions.js';
import { subtractFractions } from './subtractFractions.js';

const HALF_FIXTURE: Fraction = { denominator: 2n, numerator: 1n };
const THIRD_FIXTURE: Fraction = { denominator: 3n, numerator: 1n };

describe.each<
  [string, (first: Fraction, second: Fraction) => Fraction, Fraction]
>([
  ['addFractions', addFractions, { denominator: 6n, numerator: 5n }],
  ['subtractFractions', subtractFractions, { denominator: 6n, numerator: 1n }],
  ['multiplyFractions', multiplyFractions, { denominator: 6n, numerator: 1n }],
  ['divideFractions', divideFractions, { denominator: 2n, numerator: 3n }],
])(
  '%s',
  (
    _: string,
    calculate: (first: Fraction, second: Fraction) => Fraction,
    expected: Fraction,
  ) => {
    describe('having a half and a third', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = calculate(HALF_FIXTURE, THIRD_FIXTURE);
        });

        it('should return the exact result', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    });
  },
);
