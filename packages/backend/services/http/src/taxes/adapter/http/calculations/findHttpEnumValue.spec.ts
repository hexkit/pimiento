import { beforeAll, describe, expect, it } from 'vitest';

import { findHttpEnumValue } from './findHttpEnumValue.js';

describe(findHttpEnumValue, () => {
  describe('having a known value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findHttpEnumValue({ first: 1, second: 2 }, 2);
      });

      it('should return the HTTP value', () => {
        expect(result).toBe('second');
      });
    });
  });

  describe('having an unknown value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          findHttpEnumValue({ first: 1, second: 2 }, 3);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered with the unknown value 3'),
        );
      });
    });
  });
});
