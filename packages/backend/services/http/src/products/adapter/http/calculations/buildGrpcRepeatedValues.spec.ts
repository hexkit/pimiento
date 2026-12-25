import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcRepeatedValues } from './buildGrpcRepeatedValues.js';

describe(buildGrpcRepeatedValues, () => {
  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcRepeatedValues(undefined);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having no values', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcRepeatedValues([]);
      });

      it('should return a message without values', () => {
        expect(result).toStrictEqual({ values: [] });
      });
    });
  });

  describe('having two values', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcRepeatedValues(['a', 'b']);
      });

      it('should return a message with the values', () => {
        expect(result).toStrictEqual({ values: ['a', 'b'] });
      });
    });
  });
});
