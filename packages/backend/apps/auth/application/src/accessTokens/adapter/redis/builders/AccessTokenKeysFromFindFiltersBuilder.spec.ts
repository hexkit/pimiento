import { beforeAll, describe, expect, it } from 'vitest';

import { AccessTokenFixtures } from '../../../application/fixtures/AccessTokenFixtures.js';
import { type AccessTokenFindFilters } from '../../../application/models/AccessTokenFindFilters.js';
import { AccessTokenKeysFromFindFiltersBuilder } from './AccessTokenKeysFromFindFiltersBuilder.js';

describe(AccessTokenKeysFromFindFiltersBuilder, () => {
  let builder: AccessTokenKeysFromFindFiltersBuilder;

  beforeAll(() => {
    builder = new AccessTokenKeysFromFindFiltersBuilder();
  });

  describe('.build', () => {
    describe.each<[string, AccessTokenFindFilters, string[]]>([
      ['no token hashes', { tokenHashes: [] }, []],
      [
        'token hashes',
        { tokenHashes: [AccessTokenFixtures.anyHash] },
        [`auth:access-token:${AccessTokenFixtures.anyHash}`],
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: AccessTokenFindFilters,
        expected: string[],
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(filtersFixture);
          });

          it('should return the keys', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
