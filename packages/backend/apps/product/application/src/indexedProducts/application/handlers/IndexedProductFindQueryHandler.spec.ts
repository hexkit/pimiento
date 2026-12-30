import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { IndexedProductFindQueryFixtures } from '../fixtures/IndexedProductFindQueryFixtures.js';
import { IndexedProductFixtures } from '../fixtures/IndexedProductFixtures.js';
import { type IndexedProductFindFilters } from '../models/IndexedProductFindFilters.js';
import { type IndexedProductPersistenceOutputPort } from '../ports/IndexedProductPersistenceOutputPort.js';
import { IndexedProductFindQueryHandler } from './IndexedProductFindQueryHandler.js';

describe(IndexedProductFindQueryHandler, () => {
  let persistenceMock: Mocked<IndexedProductPersistenceOutputPort>;
  let handler: IndexedProductFindQueryHandler;

  beforeAll(() => {
    persistenceMock = {
      applySnapshot: vitest.fn(),
      deleteOlderThan: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    handler = new IndexedProductFindQueryHandler(persistenceMock);
  });

  describe('.handle', () => {
    describe('having an invalid page', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await handler.handle(
              IndexedProductFindQueryFixtures.with({
                pagination: { page: 0, pageSize: 10 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductFindQueryInvalidError', () => {
          expect(ProductFindQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not find products', () => {
          expect(persistenceMock.findMany).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, IndexedProductFindFilters]>([
      ['only malformed ids', { ids: ['not-a-uuid'] }],
      ['only malformed store ids', { storeIds: ['not-a-uuid'] }],
    ])('having %s', (_: string, filtersFixture: IndexedProductFindFilters) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await handler.handle(
            IndexedProductFindQueryFixtures.with({
              filters: filtersFixture,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find products', () => {
          expect(persistenceMock.findMany).not.toHaveBeenCalled();
        });

        it('should return an empty list', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe.each<
      [string, IndexedProductFindFilters, IndexedProductFindFilters]
    >([
      [
        'an upper case id and a text within white space',
        {
          ids: [IndexedProductFixtures.any.id.toUpperCase()],
          text: ' shirt ',
        },
        {
          ids: [IndexedProductFixtures.any.id],
          storeIds: undefined,
          text: 'shirt',
        },
      ],
      [
        'a store id and a blank text',
        {
          storeIds: [IndexedProductFixtures.any.storeId.toUpperCase()],
          text: '  ',
        },
        {
          ids: undefined,
          storeIds: [IndexedProductFixtures.any.storeId],
          text: undefined,
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        filtersFixture: IndexedProductFindFilters,
        expectedFilters: IndexedProductFindFilters,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            persistenceMock.findMany.mockResolvedValueOnce([
              IndexedProductFixtures.any,
            ]);

            result = await handler.handle(
              IndexedProductFindQueryFixtures.with({
                filters: filtersFixture,
              }),
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find products with the normalized filters', () => {
            expect(persistenceMock.findMany).toHaveBeenCalledExactlyOnceWith(
              IndexedProductFindQueryFixtures.with({
                filters: expectedFilters,
              }),
            );
          });

          it('should return the products', () => {
            expect(result).toStrictEqual([IndexedProductFixtures.any]);
          });
        });
      },
    );
  });
});
