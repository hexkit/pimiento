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
import { type ProductTypePage } from '@pimiento/backend-http';
import {
  type CreateManyProductTypeRequest,
  type CreateManyProductTypeResponse,
  type DeleteManyProductTypeRequest,
  type DeleteManyProductTypeResponse,
  type ProductTypeFindQuery,
  type FindManyProductTypeResponse,
  type UpdateProductTypeRequest,
  type UpdateProductTypeResponse,
  type ProductTypeServiceClient,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { type ProductValueSearchParameters } from '../models/ProductValueSearchParameters.js';
import { ProductTypeHttpController } from './ProductTypeHttpController.js';

const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface PaginatedProductTypeFindQuery {
  filters: { ids: string[]; storeIds: string[]; valueLike: string | undefined };
  pagination: { page: number; pageSize: number };
}

interface ProductTypeServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyProductTypeRequest, CreateManyProductTypeResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyProductTypeRequest, DeleteManyProductTypeResponse>
  >;
  findMany: Mock<
    GrpcUnaryMethod<ProductTypeFindQuery, FindManyProductTypeResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateProductTypeRequest, UpdateProductTypeResponse>
  >;
}

describe(ProductTypeHttpController, () => {
  let productTypeServiceClientMock: ProductTypeServiceClientMock;
  let productTypeHttpController: ProductTypeHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    productTypeServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    productTypeHttpController = new ProductTypeHttpController(
      productTypeServiceClientMock as unknown as ProductTypeServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createProductType', () => {
    describe('having a value', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTypeServiceClientMock.createMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              productTypes: [ProductFixtures.anyProductType],
            }),
          );

          result = await productTypeHttpController.createProductType(
            ProductFixtures.anyProduct.storeId,
            { value: 'clothing' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypeServiceClient.createMany() with the deadline', () => {
          expect(
            productTypeServiceClientMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              productTypes: [{ value: 'clothing' }],
              storeId: ProductFixtures.anyProduct.storeId,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the created product type', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductType);
        });
      });
    });

    describe('when called, and productTypeServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductTypeValueAlreadyUsed;

        productTypeServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTypeHttpController.createProductType(
            ProductFixtures.anyProduct.storeId,
            { value: 'clothing' },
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

  describe('.deleteProductType', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        productTypeServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await productTypeHttpController.deleteProductType(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProductType.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productTypeServiceClient.deleteMany() with the deadline', () => {
        expect(
          productTypeServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [ProductFixtures.anyProductType.id],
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

    describe('when called, and productTypeServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductTypeNotFound;

        productTypeServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTypeHttpController.deleteProductType(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductType.id,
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

  describe('.searchProductTypes', () => {
    describe.each<
      [string, ProductValueSearchParameters, PaginatedProductTypeFindQuery]
    >([
      [
        'no parameters',
        {},
        {
          filters: {
            ids: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
            valueLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'two ids',
        { ids: ['a', 'b'] },
        {
          filters: {
            ids: ['a', 'b'],
            storeIds: [ProductFixtures.anyProduct.storeId],
            valueLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a valueLike, a page and a page size',
        { page: 3, pageSize: 50, valueLike: 'clo' },
        {
          filters: {
            ids: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
            valueLike: 'clo',
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: ProductValueSearchParameters,
        expectedRequest: PaginatedProductTypeFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productTypeServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                productTypes: [ProductFixtures.anyProductType],
              }),
            );

            result = await productTypeHttpController.searchProductTypes(
              ProductFixtures.anyProduct.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productTypeServiceClient.findMany() with the deadline', () => {
            expect(
              productTypeServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return a page of product types', () => {
            const expected: ProductTypePage = {
              items: [ProductFixtures.anyHttpProductType],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and productTypeServiceClient.findMany() answers no product types', () => {
      let result: unknown;

      beforeAll(async () => {
        productTypeServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ productTypes: [] }),
        );

        result = await productTypeHttpController.searchProductTypes(
          ProductFixtures.anyProduct.storeId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an empty page', () => {
        const expected: ProductTypePage = { items: [], page: 1, pageSize: 10 };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and productTypeServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidProductQuery;

        productTypeServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTypeHttpController.searchProductTypes(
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

  describe('.updateProductType', () => {
    describe('having a value', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTypeServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productType: ProductFixtures.anyProductType,
            }),
          );

          result = await productTypeHttpController.updateProductType(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductType.id,
            { value: 'clothing' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypeServiceClient.update() with the deadline', () => {
          expect(
            productTypeServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              id: ProductFixtures.anyProductType.id,
              storeId: ProductFixtures.anyProduct.storeId,
              value: 'clothing',
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product type', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductType);
        });
      });
    });

    describe('when called, and productTypeServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductTypeNotFound;

        productTypeServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productTypeHttpController.updateProductType(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductType.id,
            { value: 'clothing' },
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
