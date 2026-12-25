import { beforeAll, describe, expect, it } from 'vitest';

import { buildProductHref } from './buildProductHref.ts';

describe(buildProductHref, () => {
  describe('having identifiers with reserved characters', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProductHref('a/b', 'c?d');
      });

      it('should return the encoded path of the product page', () => {
        expect(result).toBe('/admin/stores/a%2Fb/products/c%3Fd');
      });
    });
  });
});
