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
  type FindManyPublishedProductResponse,
  type PublishedProductFindQuery,
  type PublishedProductServiceClient,
} from '@pimiento/backend-product-grpc';
import {
  type FindOneStoreResponse,
  type StoreFindQuery,
  type StoreServiceClient,
} from '@pimiento/backend-store-store-grpc';

import { answerGrpcUnaryWith } from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.js';
import { type PublishedProductSearchParameters } from '../models/PublishedProductSearchParameters.js';
import { PublishedProductHttpController } from './PublishedProductHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;

describe(PublishedProductHttpController, () => {
  let findManyPublishedProductMock: Mock<
    GrpcUnaryMethod<PublishedProductFindQuery, FindManyPublishedProductResponse>
  >;
  let findOneStoreMock: Mock<
    GrpcUnaryMethod<StoreFindQuery, FindOneStoreResponse>
  >;
  let publishedProductHttpController: PublishedProductHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    findManyPublishedProductMock = vitest.fn();
    findOneStoreMock = vitest.fn();

    publishedProductHttpController = new PublishedProductHttpController(
      {
        findMany: findManyPublishedProductMock,
      } as unknown as PublishedProductServiceClient,
      { findOne: findOneStoreMock } as unknown as StoreServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.listPublishedProducts', () => {
    describe.each<
      [
        string,
        PublishedProductSearchParameters,
        string[],
        { page: number; pageSize: number },
      ]
    >([
      ['no parameters', {}, [], { page: 1, pageSize: 5 }],
      [
        'every parameter',
        { ids: PublishedProductFixtures.any.id, page: 2, pageSize: 3 },
        [PublishedProductFixtures.any.id],
        { page: 2, pageSize: 3 },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: PublishedProductSearchParameters,
        expectedIds: string[],
        expectedPagination: { page: number; pageSize: number },
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            findOneStoreMock.mockImplementationOnce(
              answerGrpcUnaryWith({ store: StoreFixtures.any }),
            );
            findManyPublishedProductMock.mockImplementationOnce(
              answerGrpcUnaryWith({
                publishedProducts: [PublishedProductFixtures.any],
              }),
            );

            result = await publishedProductHttpController.listPublishedProducts(
              StoreFixtures.any.id,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find the published products of the store with the deadline', () => {
            expect(
              findManyPublishedProductMock,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: { ids: expectedIds, storeIds: [StoreFixtures.any.id] },
                pagination: expectedPagination,
              },
              expect.any(Metadata),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return the page with the name of the store', () => {
            expect(result).toStrictEqual({
              items: [PublishedProductFixtures.anyHttp],
              ...expectedPagination,
            });
          });
        });
      },
    );

    describe('when called, and the store does not exist', () => {
      let thrown: unknown;

      beforeAll(async () => {
        findOneStoreMock.mockImplementationOnce(answerGrpcUnaryWith({}));

        try {
          await publishedProductHttpController.listPublishedProducts(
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
        expect(findManyPublishedProductMock).not.toHaveBeenCalled();
      });

      it('should throw a store-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(new ProblemError('store-not-found'));
      });
    });
  });
});
