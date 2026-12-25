import { beforeAll, describe, expect, it } from 'vitest';

import { buildMpath } from './buildMpath.js';

describe(buildMpath, () => {
  describe.each<[string, string | undefined, string, string]>([
    ['no parent', undefined, 'A', 'a'],
    ['a parent', 'a.b', 'C', 'a.b.c'],
  ])(
    'having %s',
    (
      _: string,
      parentMpathFixture: string | undefined,
      idFixture: string,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildMpath(parentMpathFixture, idFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
