import { beforeAll, describe, expect, it } from 'vitest';

import { buildReturnHref } from './buildReturnHref.ts';

describe(buildReturnHref, () => {
  describe.each<[string, string | undefined, string]>([
    ['a path to return to', '/cart?page=2', '/login?next=%2Fcart%3Fpage%3D2'],
    ['no path to return to', undefined, '/login'],
  ])(
    'having %s',
    (
      _: string,
      returnPathFixture: string | undefined,
      expectedResult: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildReturnHref('/login', returnPathFixture);
        });

        it('should return the path', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
