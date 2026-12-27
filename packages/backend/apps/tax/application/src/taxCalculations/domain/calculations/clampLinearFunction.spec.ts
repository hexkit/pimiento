import { beforeAll, describe, expect, it } from 'vitest';

import { ZERO_LINEAR_FUNCTION } from '../data/zeroLinearFunction.js';
import { type LinearFunction } from '../models/LinearFunction.js';
import { type NetAmountRange } from '../models/NetAmountRange.js';
import { buildConstantFunction } from './buildConstantFunction.js';
import { buildFraction } from './buildFraction.js';
import { clampLinearFunction } from './clampLinearFunction.js';

const OPEN_RANGE_FIXTURE: NetAmountRange = { from: null, to: null };

describe(clampLinearFunction, () => {
  describe('having a function that goes above zero at 100', () => {
    describe('when called', () => {
      let functionFixture: LinearFunction;
      let result: unknown;

      beforeAll(() => {
        functionFixture = {
          intercept: buildFraction(-100n),
          slope: buildFraction(1n),
        };
        result = clampLinearFunction(OPEN_RANGE_FIXTURE, functionFixture);
      });

      it('should return zero before and the function after', () => {
        expect(result).toStrictEqual([
          {
            function: ZERO_LINEAR_FUNCTION,
            range: { from: null, to: buildFraction(100n) },
          },
          {
            function: functionFixture,
            range: { from: buildFraction(100n), to: null },
          },
        ]);
      });
    });
  });

  describe('having a constant below zero', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = clampLinearFunction(
          OPEN_RANGE_FIXTURE,
          buildConstantFunction(buildFraction(-1n)),
        );
      });

      it('should return zero', () => {
        expect(result).toStrictEqual([
          { function: ZERO_LINEAR_FUNCTION, range: OPEN_RANGE_FIXTURE },
        ]);
      });
    });
  });
});
