import { beforeAll, describe, expect, it } from 'vitest';

import { readOneOrManyQueryValues } from './readOneOrManyQueryValues.js';

describe(readOneOrManyQueryValues, () => {
  describe.each<[string, string | string[] | undefined, string[]]>([
    ['undefined', undefined, []],
    ['one value', 'a', ['a']],
    ['several values', ['a', 'b'], ['a', 'b']],
  ])(
    'having %s',
    (
      _: string,
      valueFixture: string | string[] | undefined,
      expected: string[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readOneOrManyQueryValues(valueFixture);
        });

        it('should return the values as an array', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
