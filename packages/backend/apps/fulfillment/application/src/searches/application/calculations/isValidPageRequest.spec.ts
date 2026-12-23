import { beforeAll, describe, expect, it } from 'vitest';

import { type PageRequest } from '../models/PageRequest.js';
import { isValidPageRequest } from './isValidPageRequest.js';

describe(isValidPageRequest, () => {
  describe.each<[string, PageRequest, boolean]>([
    [
      'no page and no page size',
      { page: undefined, pageSize: undefined },
      true,
    ],
    ['page 1 and page size 50', { page: 1, pageSize: 50 }, true],
    ['page 0', { page: 0, pageSize: undefined }, false],
    ['page 1.5', { page: 1.5, pageSize: undefined }, false],
    ['page size 0', { page: undefined, pageSize: 0 }, false],
    ['page size 51', { page: undefined, pageSize: 51 }, false],
  ])(
    'having %s',
    (_: string, requestFixture: PageRequest, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidPageRequest(requestFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
