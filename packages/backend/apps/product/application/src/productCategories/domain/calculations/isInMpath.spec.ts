import { beforeAll, describe, expect, it } from 'vitest';

import { isInMpath } from './isInMpath.js';

describe(isInMpath, () => {
  describe.each<[string, string, string, boolean]>([
    ['an identifier of the path', 'a.b', 'B', true],
    ['an identifier out of the path', 'a.b', 'c', false],
    ['a part of an identifier of the path', 'aa.b', 'a', false],
  ])(
    'having %s',
    (_: string, mpathFixture: string, idFixture: string, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isInMpath(mpathFixture, idFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
