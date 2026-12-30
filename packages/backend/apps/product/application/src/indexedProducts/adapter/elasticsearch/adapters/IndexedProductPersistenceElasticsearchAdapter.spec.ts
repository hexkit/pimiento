import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { type Client, errors } from '@elastic/elasticsearch';

import { IndexedProductFindQueryFixtures } from '../../../application/fixtures/IndexedProductFindQueryFixtures.js';
import { IndexedProductFixtures } from '../../../application/fixtures/IndexedProductFixtures.js';
import { type IndexedProductFindQuery } from '../../../application/models/IndexedProductFindQuery.js';
import { IndexedProductPersistenceUnavailableError } from '../../../application/models/IndexedProductPersistenceUnavailableError.js';
import { type IndexedProductsSnapshot } from '../../../application/models/IndexedProductsSnapshot.js';
import { type IndexedProduct } from '../../../domain/models/IndexedProduct.js';
import {
  PRODUCT_INDEX_NAME,
  productIndexMappings,
  productIndexSettings,
} from '../data/productIndex.js';
import { ElasticsearchErrorFixtures } from '../fixtures/ElasticsearchErrorFixtures.js';
import { IndexedProductPersistenceElasticsearchAdapter } from './IndexedProductPersistenceElasticsearchAdapter.js';

const REMOVED_PRODUCT_ID_FIXTURE: string =
  '90000000-0000-4000-8000-000000000002';

const SNAPSHOT_FIXTURE: IndexedProductsSnapshot = {
  indexedProducts: [IndexedProductFixtures.any],
  productIds: [IndexedProductFixtures.any.id, REMOVED_PRODUCT_ID_FIXTURE],
  version: 7,
};

const DOCUMENT_FIXTURE: object = {
  createdAt: '2026-12-20T00:00:00.000Z',
  description: IndexedProductFixtures.any.description,
  handle: IndexedProductFixtures.any.handle,
  id: IndexedProductFixtures.any.id,
  lowestPrices: [
    { amount: 19.99, currencyCode: 'eur', decimals: 2, value: '1999' },
  ],
  storeId: IndexedProductFixtures.any.storeId,
  subtitle: IndexedProductFixtures.any.subtitle,
  thumbnail: IndexedProductFixtures.any.thumbnail,
  title: IndexedProductFixtures.any.title,
  version: 7,
};

async function catchError(callback: () => Promise<unknown>): Promise<unknown> {
  try {
    await callback();
  } catch (error: unknown) {
    return error;
  }

  return undefined;
}

describe(IndexedProductPersistenceElasticsearchAdapter, () => {
  let bulkMock: ReturnType<typeof vitest.fn>;
  let createMock: ReturnType<typeof vitest.fn>;
  let deleteByQueryMock: ReturnType<typeof vitest.fn>;
  let existsMock: ReturnType<typeof vitest.fn>;
  let searchMock: ReturnType<typeof vitest.fn>;
  let adapter: IndexedProductPersistenceElasticsearchAdapter;

  beforeAll(() => {
    bulkMock = vitest.fn();
    createMock = vitest.fn();
    deleteByQueryMock = vitest.fn();
    existsMock = vitest.fn();
    searchMock = vitest.fn();

    adapter = new IndexedProductPersistenceElasticsearchAdapter({
      bulk: bulkMock,
      deleteByQuery: deleteByQueryMock,
      indices: { create: createMock, exists: existsMock },
      search: searchMock,
    } as unknown as Client);
  });

  describe('.applySnapshot', () => {
    describe('having a snapshot without products', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await adapter.applySnapshot({
            indexedProducts: [],
            productIds: [],
            version: 7,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not write', () => {
          expect(bulkMock).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a snapshot with an indexed product and a removed one', () => {
      describe('when called', () => {
        beforeAll(async () => {
          existsMock.mockResolvedValueOnce(true);
          bulkMock.mockResolvedValueOnce({ items: [] });

          await adapter.applySnapshot(SNAPSHOT_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not create the index', () => {
          expect(createMock).not.toHaveBeenCalled();
        });

        it('should index the first and delete the second with the version', () => {
          expect(bulkMock).toHaveBeenCalledExactlyOnceWith({
            index: PRODUCT_INDEX_NAME,
            operations: [
              {
                index: {
                  _id: IndexedProductFixtures.any.id,
                  version: 7,
                  version_type: 'external_gte',
                },
              },
              DOCUMENT_FIXTURE,
              {
                delete: {
                  _id: REMOVED_PRODUCT_ID_FIXTURE,
                  version: 7,
                  version_type: 'external_gte',
                },
              },
            ],
          });
        });
      });

      describe('when called, and the index does not exist', () => {
        beforeAll(async () => {
          existsMock.mockResolvedValueOnce(false);
          bulkMock.mockResolvedValueOnce({ items: [] });

          await adapter.applySnapshot(SNAPSHOT_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create the index before writing', () => {
          expect(createMock).toHaveBeenCalledExactlyOnceWith(
            {
              index: PRODUCT_INDEX_NAME,
              mappings: productIndexMappings,
              settings: productIndexSettings,
            },
            { requestTimeout: 60000 },
          );
          expect(createMock).toHaveBeenCalledBefore(bulkMock);
        });
      });

      describe('when called, and another instance creates the index first', () => {
        beforeAll(async () => {
          existsMock.mockResolvedValueOnce(false);
          createMock.mockRejectedValueOnce(
            ElasticsearchErrorFixtures.indexAlreadyExists,
          );
          bulkMock.mockResolvedValueOnce({ items: [] });

          await adapter.applySnapshot(SNAPSHOT_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should write', () => {
          expect(bulkMock).toHaveBeenCalledTimes(1);
        });
      });

      describe('when called, and the index is not created', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = ElasticsearchErrorFixtures.withStatusCode(400);
          existsMock.mockResolvedValueOnce(false);
          createMock.mockRejectedValueOnce(errorFixture);

          thrown = await catchError(async () =>
            adapter.applySnapshot(SNAPSHOT_FIXTURE),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and the index holds a newer version of a product', () => {
        let result: unknown;

        beforeAll(async () => {
          existsMock.mockResolvedValueOnce(true);
          bulkMock.mockResolvedValueOnce({
            items: [
              {
                index: {
                  error: { type: 'version_conflict_engine_exception' },
                  status: 409,
                },
              },
              { delete: { status: 404 } },
            ],
          });

          result = await adapter.applySnapshot(SNAPSHOT_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and a product is not written', () => {
        let thrown: unknown;

        beforeAll(async () => {
          existsMock.mockResolvedValueOnce(true);
          bulkMock.mockResolvedValueOnce({
            items: [
              {
                index: {
                  error: { type: 'es_rejected_execution_exception' },
                  status: 429,
                },
              },
            ],
          });

          thrown = await catchError(async () =>
            adapter.applySnapshot(SNAPSHOT_FIXTURE),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an IndexedProductPersistenceUnavailableError', () => {
          expect(IndexedProductPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });

      describe('when called, and Elasticsearch refuses a product', () => {
        let thrown: unknown;

        beforeAll(async () => {
          existsMock.mockResolvedValueOnce(true);
          bulkMock.mockResolvedValueOnce({
            items: [
              {
                index: {
                  _id: IndexedProductFixtures.any.id,
                  error: {
                    reason: 'failed to parse',
                    type: 'document_parsing_exception',
                  },
                  status: 400,
                },
              },
            ],
          });

          thrown = await catchError(async () =>
            adapter.applySnapshot(SNAPSHOT_FIXTURE),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an error that names the product and the reason', () => {
          expect(thrown).toStrictEqual(
            new Error(
              `Elasticsearch refused the product ${IndexedProductFixtures.any.id}: failed to parse`,
            ),
          );
        });
      });
    });
  });

  describe('.deleteOlderThan', () => {
    describe('when called', () => {
      beforeAll(async () => {
        await adapter.deleteOlderThan(7);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete the documents with a lower version', () => {
        expect(deleteByQueryMock).toHaveBeenCalledExactlyOnceWith(
          {
            conflicts: 'proceed',
            ignore_unavailable: true,
            index: PRODUCT_INDEX_NAME,
            query: { range: { version: { lt: 7 } } },
          },
          { requestTimeout: 60000 },
        );
      });
    });
  });

  describe('.findMany', () => {
    describe('having the third page', () => {
      let queryFixture: IndexedProductFindQuery;

      beforeAll(() => {
        queryFixture = IndexedProductFindQueryFixtures.with({
          pagination: { page: 3, pageSize: 10 },
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          searchMock.mockResolvedValueOnce({
            hits: { hits: [{ _source: DOCUMENT_FIXTURE }] },
          });

          result = await adapter.findMany(queryFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should search the page', () => {
          expect(searchMock).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
              from: 20,
              ignore_unavailable: true,
              index: PRODUCT_INDEX_NAME,
              size: 10,
            }),
          );
        });

        it('should return the products', () => {
          expect(result).toStrictEqual([IndexedProductFixtures.any]);
        });
      });

      describe('when called, and Elasticsearch is unreachable', () => {
        let thrown: unknown;

        beforeAll(async () => {
          searchMock.mockRejectedValueOnce(
            new errors.ConnectionError('refused'),
          );

          thrown = await catchError(async () => adapter.findMany(queryFixture));
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw an IndexedProductPersistenceUnavailableError', () => {
          expect(IndexedProductPersistenceUnavailableError.is(thrown)).toBe(
            true,
          );
        });
      });
    });
  });

  describe('.findOne', () => {
    describe.each<[string, object[], IndexedProduct | null]>([
      ['no document', [], null],
      [
        'a document',
        [{ _source: DOCUMENT_FIXTURE }],
        IndexedProductFixtures.any,
      ],
    ])(
      'when called, and the search answers %s',
      (_: string, hitsFixture: object[], expected: IndexedProduct | null) => {
        let result: unknown;

        beforeAll(async () => {
          searchMock.mockResolvedValueOnce({ hits: { hits: hitsFixture } });

          result = await adapter.findOne(IndexedProductFindQueryFixtures.any);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the first product or null', () => {
          expect(result).toStrictEqual(expected);
        });
      },
    );
  });
});
