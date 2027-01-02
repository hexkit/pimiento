import { beforeAll, describe, expect, it } from 'vitest';

import { buildCartApiPath } from './buildCartApiPath.ts';

describe(buildCartApiPath, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildCartApiPath('a/b');
    });

    it('should return the path, with the identifier escaped', () => {
      expect(result).toBe('/v1/carts/a%2Fb');
    });
  });
});
