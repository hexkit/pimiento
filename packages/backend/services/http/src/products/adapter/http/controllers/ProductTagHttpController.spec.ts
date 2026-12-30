import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata, type ServiceError } from '@grpc/grpc-js';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type ProductTagPage } from '@pimiento/backend-http';
import {
  type CreateManyProductTagRequest,
  type CreateManyProductTagResponse,
  type DeleteManyProductTagRequest,
  type DeleteManyProductTagResponse,
  type ProductTagFindQuery,
  type FindManyProductTagResponse,
  type UpdateProductTagRequest,
  type UpdateProductTagResponse,
  type ProductTagServiceClient,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { type ProductTagSearchParameters } from '../models/ProductTagSearchParameters.js';
import { ProductTagHttpController } from './ProductTagHttpController.js';

const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface PaginatedProductTagFindQuery {
  filters: {
    ids: string[];
    productIds: string[];
    storeIds: string[];
    value: string | undefined;
    valueLike: string | undefined;
  };
  pagination: { page: number; pageSize: number };
}

interface ProductTagServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyProductTagRequest, CreateManyProductTagResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyProductTagRequest, DeleteManyProductTagResponse>
  >;
  findMany: Mock<
    GrpcUnaryMethod<ProductTagFindQuery, FindManyProductTagResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateProductTagRequest, UpdateProductTagResponse>
  >;
}

describe(ProductTagHttpController, () => {
  let productTagServiceClientMock: ProductTagServiceClientMock;
  let productTagHttpController: ProductTagHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    productTagServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    productTagHttpController = new ProductTagHttpController(
      productTagServiceClientMock as unknown as ProductTagServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createProductTag', () => {
    describe('having a value', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTagServiceClientMock.createMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              productTags: [ProductFixtures.anyProductTag],
            }),
          );

          result = await productTagHttpController.createProductTag(
            ProductFixtures.anyProduct.storeId,
            { value: 'summer' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTagServiceClient.createMany() with the deadline', () => {
          expect(
            productTagServiceClientMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              productTags: [{ value: 'summer' }],
              storeId: ProductFixtures.anyProduct.storeId,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the created product tag', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductTag);
        });
      });
    });

    describe('when called, and productTagServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductTagValueAlreadyUsed;

        productTagServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTagHttpController.createProductTag(
            ProductFixtures.anyProduct.storeId,
            { value: 'summer' },
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.deleteProductTag', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        productTagServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await productTagHttpController.deleteProductTag(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProductTag.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productTagServiceClient.deleteMany() with the deadline', () => {
        expect(
          productTagServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [ProductFixtures.anyProductTag.id],
            storeId: ProductFixtures.anyProduct.storeId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and productTagServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductTagNotFound;

        productTagServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTagHttpController.deleteProductTag(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductTag.id,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.searchProductTags', () => {
    describe.each<
      [string, ProductTagSearchParameters, PaginatedProductTagFindQuery]
    >([
      [
        'no parameters',
        {},
        {
          filters: {
            ids: [],
            productIds: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
            value: undefined,
            valueLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'two ids and a product id',
        { ids: ['a', 'b'], productIds: 'p' },
        {
          filters: {
            ids: ['a', 'b'],
            productIds: ['p'],
            storeIds: [ProductFixtures.anyProduct.storeId],
            value: undefined,
            valueLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a value',
        { value: 'tv' },
        {
          filters: {
            ids: [],
            productIds: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
            value: 'tv',
            valueLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a valueLike, a page and a page size',
        { page: 3, pageSize: 50, valueLike: 'sum' },
        {
          filters: {
            ids: [],
            productIds: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
            value: undefined,
            valueLike: 'sum',
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: ProductTagSearchParameters,
        expectedRequest: PaginatedProductTagFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productTagServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                productTags: [ProductFixtures.anyProductTag],
              }),
            );

            result = await productTagHttpController.searchProductTags(
              ProductFixtures.anyProduct.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productTagServiceClient.findMany() with the deadline', () => {
            expect(
              productTagServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return a page of product tags', () => {
            const expected: ProductTagPage = {
              items: [ProductFixtures.anyHttpProductTag],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and productTagServiceClient.findMany() answers no product tags', () => {
      let result: unknown;

      beforeAll(async () => {
        productTagServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ productTags: [] }),
        );

        result = await productTagHttpController.searchProductTags(
          ProductFixtures.anyProduct.storeId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an empty page', () => {
        const expected: ProductTagPage = { items: [], page: 1, pageSize: 10 };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and productTagServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidProductQuery;

        productTagServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTagHttpController.searchProductTags(
            ProductFixtures.anyProduct.storeId,
            {},
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.updateProductTag', () => {
    describe('having a value', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTagServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({ productTag: ProductFixtures.anyProductTag }),
          );

          result = await productTagHttpController.updateProductTag(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductTag.id,
            { value: 'summer' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTagServiceClient.update() with the deadline', () => {
          expect(
            productTagServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              id: ProductFixtures.anyProductTag.id,
              storeId: ProductFixtures.anyProduct.storeId,
              value: 'summer',
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product tag', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductTag);
        });
      });
    });

    describe('when called, and productTagServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductTagNotFound;

        productTagServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTagHttpController.updateProductTag(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductTag.id,
            { value: 'summer' },
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
