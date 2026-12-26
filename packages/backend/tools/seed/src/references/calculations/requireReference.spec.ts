import { beforeAll, describe, expect, it } from 'vitest';

import { requireReference } from './requireReference.js';

describe(requireReference, () => {
  describe('having a known key', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = requireReference(new Map([['one', '1']]), 'one');
      });

      it('should return the value', () => {
        expect(result).toBe('1');
      });
    });
  });

  describe('having an unknown key', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          requireReference(new Map(), 'one');
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error naming the key', () => {
        expect(result).toStrictEqual(
          new Error('The seed data names "one", which was not seeded'),
        );
      });
    });
  });
});
