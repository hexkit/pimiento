import { beforeAll, describe, expect, it } from 'vitest';

import { buildGrpcNullableValue } from './buildGrpcNullableValue.js';

describe(buildGrpcNullableValue, () => {
  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcNullableValue(undefined);
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });
  });

  describe('having null', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcNullableValue(null);
      });

      it('should return a message without a value', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('having a value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcNullableValue('Cotton');
      });

      it('should return a message with the value', () => {
        expect(result).toStrictEqual({ value: 'Cotton' });
      });
    });
  });

  describe('having zero', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildGrpcNullableValue(0);
      });

      it('should return a message with the value', () => {
        expect(result).toStrictEqual({ value: 0 });
      });
    });
  });
});
