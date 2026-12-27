import { beforeAll, describe, expect, it } from 'vitest';

import { type Pagination as PaginationMessage } from '@pimiento/backend-tax-grpc';

import { readPagination } from './readPagination.js';

describe(readPagination, () => {
  describe.each<[string, PaginationMessage | undefined, unknown]>([
    ['no pagination', undefined, undefined],
    ['a page and its size', { page: 2, pageSize: 5 }, { page: 2, pageSize: 5 }],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: PaginationMessage | undefined,
      expected: unknown,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readPagination(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
