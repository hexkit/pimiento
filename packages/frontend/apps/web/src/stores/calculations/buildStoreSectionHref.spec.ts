import { beforeAll, describe, expect, it } from 'vitest';

import { buildStoreSectionHref } from './buildStoreSectionHref.ts';

describe(buildStoreSectionHref, () => {
  describe.each<[string, string, string | undefined, string]>([
    [
      'no segment',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      undefined,
      '/admin/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
    ],
    [
      'a segment',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      'fulfillment-sets',
      '/admin/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/fulfillment-sets',
    ],
    [
      'a store id with reserved characters',
      '../users',
      undefined,
      '/admin/stores/..%2Fusers',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      segmentFixture: string | undefined,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildStoreSectionHref(storeIdFixture, segmentFixture);
        });

        it('should return the section path', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
