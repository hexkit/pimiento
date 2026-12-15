import { beforeAll, describe, expect, it } from 'vitest';

import { describeHttpApiFailure } from './describeHttpApiFailure.ts';

describe(describeHttpApiFailure, () => {
  describe('having code "authentication-failed"', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeHttpApiFailure('authentication-failed');
      });

      it('should return a message', () => {
        expect(result).toBe('That email and password do not match.');
      });
    });
  });

  describe('having code "unreachable"', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeHttpApiFailure('unreachable');
      });

      it('should return a message', () => {
        expect(result).toBe(
          'We could not reach Pimiento. Check your connection and try again.',
        );
      });
    });
  });
});
