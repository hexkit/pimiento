import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { buildHttpProductTag } from './buildHttpProductTag.js';

describe(buildHttpProductTag, () => {
  describe('having a product tag', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHttpProductTag(ProductFixtures.anyProductTag);
      });

      it('should return the product tag', () => {
        expect(result).toStrictEqual(ProductFixtures.anyHttpProductTag);
      });
    });
  });

  describe('having undefined', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          buildHttpProductTag(undefined);
        } catch (error: unknown) {
          result = error;
        }
      });

      it('should throw an Error', () => {
        expect(result).toStrictEqual(
          new Error('The product tag service answered without a product tag'),
        );
      });
    });
  });
});
