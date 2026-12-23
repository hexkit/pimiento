import { beforeAll, describe, expect, it } from 'vitest';

import { AccessTokenFixtures } from '../../../application/fixtures/AccessTokenFixtures.js';
import { buildAccessTokenKey } from './buildAccessTokenKey.js';

describe(buildAccessTokenKey, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildAccessTokenKey(AccessTokenFixtures.anyHash);
    });

    it('should return the key of the token hash', () => {
      expect(result).toBe(`auth:access-token:${AccessTokenFixtures.anyHash}`);
    });
  });
});
