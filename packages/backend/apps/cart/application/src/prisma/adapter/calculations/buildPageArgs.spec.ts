import { beforeAll, describe, expect, it } from 'vitest';

import { type Pagination } from '@pimiento/backend-common';

import { buildPageArgs } from './buildPageArgs.js';

describe(buildPageArgs, () => {
  describe.each<
    [string, Pagination | undefined, { skip?: number; take?: number }]
  >([
    ['no pagination', undefined, {}],
    ['the first page', { page: 1, pageSize: 10 }, { skip: 0, take: 10 }],
    ['a later page', { page: 3, pageSize: 20 }, { skip: 40, take: 20 }],
  ])(
    'having %s',
    (
      _: string,
      paginationFixture: Pagination | undefined,
      expected: { skip?: number; take?: number },
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildPageArgs(paginationFixture);
        });

        it('should return the Prisma page arguments', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
