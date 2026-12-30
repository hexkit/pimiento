import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata } from '@grpc/grpc-js';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type FindManyIndexedProductResponse,
  type IndexedProductFindQuery,
  type IndexedProductServiceClient,
} from '@pimiento/backend-product-grpc';
import {
  type FindManyStoreResponse,
  type FindOneStoreResponse,
  type StoreFindQuery,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { answerGrpcUnaryWith } from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { buildGrpcIndexedProductFindQuery } from '../calculations/buildGrpcIndexedProductFindQuery.js';
import { IndexedProductFixtures } from '../fixtures/IndexedProductFixtures.js';
import { ProductSearchHttpController } from './ProductSearchHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const DELETED_STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-000000000000';

describe(ProductSearchHttpController, () => {
  let findManyIndexedProductMock: Mock<
    GrpcUnaryMethod<IndexedProductFindQuery, FindManyIndexedProductResponse>
  >;
  let findManyStoreMock: Mock<
    GrpcUnaryMethod<StoreFindQuery, FindManyStoreResponse>
  >;
  let findOneStoreMock: Mock<
    GrpcUnaryMethod<StoreFindQuery, FindOneStoreResponse>
  >;
  let productSearchHttpController: ProductSearchHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    findManyIndexedProductMock = vitest.fn();
    findManyStoreMock = vitest.fn();
    findOneStoreMock = vitest.fn();

    productSearchHttpController = new ProductSearchHttpController(
      {
        findMany: findManyIndexedProductMock,
      } as unknown as IndexedProductServiceClient,
      {
        findMany: findManyStoreMock,
        findOne: findOneStoreMock,
      } as unknown as StoreServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.searchPublishedProducts', () => {
    describe('when called, and no product matches', () => {
      let result: unknown;

      beforeAll(async () => {
        findManyIndexedProductMock.mockImplementationOnce(
          answerGrpcUnaryWith({ indexedProducts: [] }),
        );

        result = await productSearchHttpController.searchPublishedProducts({
          text: 'shirt',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not find stores', () => {
        expect(findManyStoreMock).not.toHaveBeenCalled();
      });

      it('should return an empty page', () => {
        expect(result).toStrictEqual({
          hasNextPage: false,
          items: [],
          page: 1,
          pageSize: 10,
        });
      });
    });

    describe('when called, and products of a store and of a deleted store match', () => {
      let result: unknown;

      beforeAll(async () => {
        findManyIndexedProductMock.mockImplementationOnce(
          answerGrpcUnaryWith({
            indexedProducts: [
              IndexedProductFixtures.any,
              {
                ...IndexedProductFixtures.any,
                storeId: DELETED_STORE_ID_FIXTURE,
              },
              IndexedProductFixtures.any,
            ],
          }),
        );
        findManyStoreMock.mockImplementationOnce(
          answerGrpcUnaryWith({ stores: [StoreFixtures.any] }),
        );

        result = await productSearchHttpController.searchPublishedProducts({
          page: 2,
          pageSize: 3,
          text: 'shirt',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the products of every store with the deadline', () => {
        expect(findManyIndexedProductMock).toHaveBeenCalledExactlyOnceWith(
          buildGrpcIndexedProductFindQuery(
            { page: 2, pageSize: 3, text: 'shirt' },
            [],
          ),
          expect.any(Metadata),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should find each store once with the deadline', () => {
        expect(findManyStoreMock).toHaveBeenCalledExactlyOnceWith(
          {
            filters: { ids: [StoreFixtures.any.id, DELETED_STORE_ID_FIXTURE] },
          },
          expect.any(Metadata),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the products whose store exists, and that there is a next page', () => {
        expect(result).toStrictEqual({
          hasNextPage: true,
          items: [
            IndexedProductFixtures.anySearchResult,
            IndexedProductFixtures.anySearchResult,
          ],
          page: 2,
          pageSize: 3,
        });
      });
    });
  });

  describe('.searchPublishedProductsOfStore', () => {
    describe('when called, and the last reachable page is full', () => {
      let result: unknown;

      beforeAll(async () => {
        findOneStoreMock.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );
        findManyIndexedProductMock.mockImplementationOnce(
          answerGrpcUnaryWith({
            indexedProducts: [IndexedProductFixtures.any],
          }),
        );

        result =
          await productSearchHttpController.searchPublishedProductsOfStore(
            StoreFixtures.any.id,
            { page: 10000, pageSize: 1 },
          );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return that there is no next page', () => {
        expect(result).toStrictEqual({
          hasNextPage: false,
          items: [IndexedProductFixtures.anySearchResult],
          page: 10000,
          pageSize: 1,
        });
      });
    });

    describe('when called, and the store does not exist', () => {
      let thrown: unknown;

      beforeAll(async () => {
        findOneStoreMock.mockImplementationOnce(answerGrpcUnaryWith({}));

        try {
          await productSearchHttpController.searchPublishedProductsOfStore(
            StoreFixtures.any.id,
            {},
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not find products', () => {
        expect(findManyIndexedProductMock).not.toHaveBeenCalled();
      });

      it('should throw a store-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(new ProblemError('store-not-found'));
      });
    });

    describe('when called, and a product matches', () => {
      let result: unknown;

      beforeAll(async () => {
        findOneStoreMock.mockImplementationOnce(
          answerGrpcUnaryWith({ store: StoreFixtures.any }),
        );
        findManyIndexedProductMock.mockImplementationOnce(
          answerGrpcUnaryWith({
            indexedProducts: [IndexedProductFixtures.any],
          }),
        );

        result =
          await productSearchHttpController.searchPublishedProductsOfStore(
            StoreFixtures.any.id,
            { text: 'shirt' },
          );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the products of the store', () => {
        expect(findManyIndexedProductMock).toHaveBeenCalledExactlyOnceWith(
          buildGrpcIndexedProductFindQuery({ text: 'shirt' }, [
            StoreFixtures.any.id,
          ]),
          expect.any(Metadata),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the products', () => {
        expect(result).toStrictEqual({
          hasNextPage: false,
          items: [IndexedProductFixtures.anySearchResult],
          page: 1,
          pageSize: 10,
        });
      });
    });
  });
});
