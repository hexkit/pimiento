import { beforeAll, describe, expect, it } from 'vitest';

import { filterUuids } from './filterUuids.js';

const UUID_FIXTURE: string = '10000000-0000-4000-8000-00000000000a';

describe(filterUuids, () => {
  describe.each<
    [string, readonly string[] | undefined, readonly string[] | undefined]
  >([
    ['no identifiers', undefined, undefined],
    ['an empty list', [], []],
    [
      'a UUID and a malformed identifier',
      [UUID_FIXTURE, 'not-a-uuid'],
      [UUID_FIXTURE],
    ],
  ])(
    'having %s',
    (
      _: string,
      idsFixture: readonly string[] | undefined,
      expected: readonly string[] | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = filterUuids(idsFixture);
        });

        it('should return only the UUIDs', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
