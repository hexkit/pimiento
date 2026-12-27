import { beforeAll, describe, expect, it } from 'vitest';

import { type LinearFunction } from '../models/LinearFunction.js';
import { buildFraction } from './buildFraction.js';
import { evaluateLinearFunction } from './evaluateLinearFunction.js';
import { scaleLinearFunction } from './scaleLinearFunction.js';
import { sumLinearFunctions } from './sumLinearFunctions.js';

const FIRST_FIXTURE: LinearFunction = {
  intercept: buildFraction(3n),
  slope: buildFraction(1n, 2n),
};
const SECOND_FIXTURE: LinearFunction = {
  intercept: buildFraction(-1n),
  slope: buildFraction(1n),
};

describe(sumLinearFunctions, () => {
  describe('having two functions', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = sumLinearFunctions([FIRST_FIXTURE, SECOND_FIXTURE]);
      });

      it('should add their slopes and their intercepts', () => {
        expect(result).toStrictEqual({
          intercept: buildFraction(2n),
          slope: buildFraction(3n, 2n),
        });
      });
    });
  });
});

describe(scaleLinearFunction, () => {
  describe('having a factor', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = scaleLinearFunction(FIRST_FIXTURE, buildFraction(2n));
      });

      it('should multiply the slope and the intercept', () => {
        expect(result).toStrictEqual({
          intercept: buildFraction(6n),
          slope: buildFraction(1n),
        });
      });
    });
  });
});

describe(evaluateLinearFunction, () => {
  describe('having a net amount', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = evaluateLinearFunction(FIRST_FIXTURE, buildFraction(10n));
      });

      it('should return the amount', () => {
        expect(result).toStrictEqual(buildFraction(8n));
      });
    });
  });
});
