import { beforeAll, describe, expect, it } from 'vitest';

import { omitUndefined } from './omitUndefined.js';

describe(omitUndefined, () => {
  describe.each<[string, object, object]>([
    ['an empty object', {}, {}],
    [
      'undefined, null and set values',
      { a: undefined, b: null, c: 0 },
      { b: null, c: 0 },
    ],
  ])('having %s', (_: string, objectFixture: object, expected: object) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = omitUndefined(objectFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
