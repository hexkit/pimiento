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
  type FindManyPublishedProductVariantResponse,
  type FindOnePublishedProductResponse,
  type PublishedProductFindQuery,
  type PublishedProductServiceClient,
  type PublishedProductVariantFindQuery,
  type PublishedProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';

import { answerGrpcUnaryWith } from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.js';
import { type ProductVariantSearchParameters } from '../models/ProductVariantSearchParameters.js';
import { PublishedProductVariantHttpController } from './PublishedProductVariantHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;

describe(PublishedProductVariantHttpController, () => {
  let findManyPublishedProductVariantMock: Mock<
    GrpcUnaryMethod<
      PublishedProductVariantFindQuery,
      FindManyPublishedProductVariantResponse
    >
  >;
  let findOnePublishedProductMock: Mock<
    GrpcUnaryMethod<PublishedProductFindQuery, FindOnePublishedProductResponse>
  >;
  let publishedProductVariantHttpController: PublishedProductVariantHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    findManyPublishedProductVariantMock = vitest.fn();
    findOnePublishedProductMock = vitest.fn();

    publishedProductVariantHttpController =
      new PublishedProductVariantHttpController(
        {
          findOne: findOnePublishedProductMock,
        } as unknown as PublishedProductServiceClient,
        {
          findMany: findManyPublishedProductVariantMock,
        } as unknown as PublishedProductVariantServiceClient,
      );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.listPublishedProductVariants', () => {
    describe.each<
      [
        string,
        ProductVariantSearchParameters,
        string[],
        { page: number; pageSize: number },
      ]
    >([
      ['no parameters', {}, [], { page: 1, pageSize: 10 }],
      [
        'every parameter',
        {
          ids: [PublishedProductFixtures.anyVariant.id],
          page: 2,
          pageSize: 50,
        },
        [PublishedProductFixtures.anyVariant.id],
        { page: 2, pageSize: 50 },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: ProductVariantSearchParameters,
        expectedIds: string[],
        expectedPagination: { page: number; pageSize: number },
      ) => {
        describe('when called, and a variant matches', () => {
          let result: unknown;

          beforeAll(async () => {
            findManyPublishedProductVariantMock.mockImplementationOnce(
              answerGrpcUnaryWith({
                publishedProductVariants: [PublishedProductFixtures.anyVariant],
              }),
            );

            result =
              await publishedProductVariantHttpController.listPublishedProductVariants(
                StoreFixtures.any.id,
                PublishedProductFixtures.any.id,
                parametersFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should find the variants of the product in the store with the deadline', () => {
            expect(
              findManyPublishedProductVariantMock,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: {
                  ids: expectedIds,
                  productIds: [PublishedProductFixtures.any.id],
                  storeIds: [StoreFixtures.any.id],
                },
                pagination: expectedPagination,
              },
              expect.any(Metadata),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should not find the product', () => {
            expect(findOnePublishedProductMock).not.toHaveBeenCalled();
          });

          it('should return the page', () => {
            expect(result).toStrictEqual({
              items: [PublishedProductFixtures.anyHttpVariant],
              ...expectedPagination,
            });
          });
        });
      },
    );

    describe.each<[string, number]>([
      ['the first page', 1],
      ['a later page', 2],
    ])('having %s', (_: string, pageFixture: number) => {
      describe('when called, and no variant matches in a published product', () => {
        let result: unknown;

        beforeAll(async () => {
          findManyPublishedProductVariantMock.mockImplementationOnce(
            answerGrpcUnaryWith({ publishedProductVariants: [] }),
          );
          findOnePublishedProductMock.mockImplementationOnce(
            answerGrpcUnaryWith({
              publishedProduct: PublishedProductFixtures.any,
            }),
          );

          result =
            await publishedProductVariantHttpController.listPublishedProductVariants(
              StoreFixtures.any.id,
              PublishedProductFixtures.any.id,
              { page: pageFixture },
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return an empty page', () => {
          expect(result).toStrictEqual({
            items: [],
            page: pageFixture,
            pageSize: 10,
          });
        });
      });

      describe('when called, and the product is not published', () => {
        let thrown: unknown;

        beforeAll(async () => {
          findManyPublishedProductVariantMock.mockImplementationOnce(
            answerGrpcUnaryWith({ publishedProductVariants: [] }),
          );
          findOnePublishedProductMock.mockImplementationOnce(
            answerGrpcUnaryWith({}),
          );

          try {
            await publishedProductVariantHttpController.listPublishedProductVariants(
              StoreFixtures.any.id,
              PublishedProductFixtures.any.id,
              { page: pageFixture },
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a product-not-found ProblemError', () => {
          expect(thrown).toStrictEqual(new ProblemError('product-not-found'));
        });
      });
    });
  });
});
