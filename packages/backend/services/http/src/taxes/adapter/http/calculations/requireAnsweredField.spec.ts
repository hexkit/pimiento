import { beforeAll, describe, expect, it } from 'vitest';

import { requireAnsweredField } from './requireAnsweredField.js';

describe(requireAnsweredField, () => {
  describe('having a value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = requireAnsweredField(false, 'a field');
      });

      it('should return the value', () => {
        expect(result).toBe(false);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          requireAnsweredField(undefined, 'a field');
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The tax service answered without a field'),
        );
      });
    });
  });
});
