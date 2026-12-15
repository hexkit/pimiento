import { beforeAll, describe, expect, it } from 'vitest';

import { isForwardingSecret } from './isForwardingSecret.js';

const FORWARDING_SECRET: string = 'storefront-forwarding-secret-0123456789';

describe(isForwardingSecret, () => {
  describe.each<[string, string, boolean]>([
    ['the same secret', FORWARDING_SECRET, true],
    [
      'another secret of the same length',
      `${FORWARDING_SECRET.slice(0, -1)}X`,
      false,
    ],
    ['a prefix of the secret', FORWARDING_SECRET.slice(0, 8), false],
    ['an empty candidate', '', false],
  ])('having %s', (_: string, candidateFixture: string, expected: boolean) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = isForwardingSecret(FORWARDING_SECRET, candidateFixture);
      });

      it(`should return ${String(expected)}`, () => {
        expect(result).toBe(expected);
      });
    });
  });
});
