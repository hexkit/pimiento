import { beforeAll, describe, expect, it } from 'vitest';

import { requireAnswered } from './requireAnswered.js';

describe(requireAnswered, () => {
  describe('having a value', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = requireAnswered(0, 'an amount');
      });

      it('should return the value', () => {
        expect(result).toBe(0);
      });
    });
  });

  describe('having no value', () => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          requireAnswered(undefined, 'an amount');
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw an Error that names it', () => {
        expect(thrown).toStrictEqual(
          new Error('The tax service answered without an amount'),
        );
      });
    });
  });
});
