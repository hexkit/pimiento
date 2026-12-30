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
import { type ProductCategoryPage } from '@pimiento/backend-http';
import {
  type CreateManyProductCategoryRequest,
  type CreateManyProductCategoryResponse,
  type DeleteManyProductCategoryRequest,
  type DeleteManyProductCategoryResponse,
  type ProductCategoryFindQuery,
  type FindManyProductCategoryResponse,
  type UpdateProductCategoryRequest,
  type UpdateProductCategoryResponse,
  type ProductCategoryServiceClient,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { type ProductCategorySearchParameters } from '../models/ProductCategorySearchParameters.js';
import { ProductCategoryHttpController } from './ProductCategoryHttpController.js';

const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface PaginatedProductCategoryFindQuery {
  filters: {
    ids: string[];
    name: string | undefined;
    nameLike: string | undefined;
    parentCategoryIds: string[];
    productIds: string[];
    storeIds: string[];
  };
  pagination: { page: number; pageSize: number };
}

interface ProductCategoryServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyProductCategoryRequest,
      CreateManyProductCategoryResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyProductCategoryRequest,
      DeleteManyProductCategoryResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<ProductCategoryFindQuery, FindManyProductCategoryResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateProductCategoryRequest, UpdateProductCategoryResponse>
  >;
}

describe(ProductCategoryHttpController, () => {
  let productCategoryServiceClientMock: ProductCategoryServiceClientMock;
  let productCategoryHttpController: ProductCategoryHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    productCategoryServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    productCategoryHttpController = new ProductCategoryHttpController(
      productCategoryServiceClientMock as unknown as ProductCategoryServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createProductCategory', () => {
    describe('having every field', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryServiceClientMock.createMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              productCategories: [ProductFixtures.anyProductCategory],
            }),
          );

          result = await productCategoryHttpController.createProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategoryCreation,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryServiceClient.createMany() with the deadline', () => {
          expect(
            productCategoryServiceClientMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              productCategories: [
                {
                  description: 'Everything with sleeves',
                  handle: 'shirts',
                  isActive: true,
                  isInternal: false,
                  name: 'Shirts',
                  parentCategoryId:
                    ProductFixtures.anyProductCategoryCreation.parentCategoryId,
                  rank: 3,
                  taxClassId:
                    ProductFixtures.anyProductCategoryCreation.taxClassId,
                },
              ],
              storeId: ProductFixtures.anyProduct.storeId,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the created product category', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductCategory);
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryServiceClientMock.createMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              productCategories: [ProductFixtures.anyProductCategory],
            }),
          );

          result = await productCategoryHttpController.createProductCategory(
            ProductFixtures.anyProduct.storeId,
            { name: 'Shirts' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryServiceClient.createMany() with the deadline', () => {
          expect(
            productCategoryServiceClientMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              productCategories: [
                {
                  description: undefined,
                  handle: undefined,
                  isActive: false,
                  isInternal: false,
                  name: 'Shirts',
                  parentCategoryId: undefined,
                  rank: undefined,
                  taxClassId: undefined,
                },
              ],
              storeId: ProductFixtures.anyProduct.storeId,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the created product category', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductCategory);
        });
      });
    });

    describe('when called, and productCategoryServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductCategoryNotFound;

        productCategoryServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productCategoryHttpController.createProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategoryCreation,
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

  describe('.deleteProductCategory', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        productCategoryServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await productCategoryHttpController.deleteProductCategory(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProductCategory.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productCategoryServiceClient.deleteMany() with the deadline', () => {
        expect(
          productCategoryServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [ProductFixtures.anyProductCategory.id],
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

    describe('when called, and productCategoryServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductCategoryHasChildren;

        productCategoryServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productCategoryHttpController.deleteProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategory.id,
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

  describe('.searchProductCategories', () => {
    describe.each<
      [
        string,
        ProductCategorySearchParameters,
        PaginatedProductCategoryFindQuery,
      ]
    >([
      [
        'no parameters',
        {},
        {
          filters: {
            ids: [],
            name: undefined,
            nameLike: undefined,
            parentCategoryIds: [],
            productIds: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'two ids, a parent category id and a product id',
        { ids: ['a', 'b'], parentCategoryIds: 'c', productIds: 'p' },
        {
          filters: {
            ids: ['a', 'b'],
            name: undefined,
            nameLike: undefined,
            parentCategoryIds: ['c'],
            productIds: ['p'],
            storeIds: [ProductFixtures.anyProduct.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a name',
        { name: 'tv' },
        {
          filters: {
            ids: [],
            name: 'tv',
            nameLike: undefined,
            parentCategoryIds: [],
            productIds: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a nameLike, a page and a page size',
        { nameLike: 'shi', page: 3, pageSize: 50 },
        {
          filters: {
            ids: [],
            name: undefined,
            nameLike: 'shi',
            parentCategoryIds: [],
            productIds: [],
            storeIds: [ProductFixtures.anyProduct.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: ProductCategorySearchParameters,
        expectedRequest: PaginatedProductCategoryFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productCategoryServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                productCategories: [ProductFixtures.anyProductCategory],
              }),
            );

            result =
              await productCategoryHttpController.searchProductCategories(
                ProductFixtures.anyProduct.storeId,
                parametersFixture,
              );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productCategoryServiceClient.findMany() with the deadline', () => {
            expect(
              productCategoryServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return a page of product categories', () => {
            const expected: ProductCategoryPage = {
              items: [ProductFixtures.anyHttpProductCategory],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and productCategoryServiceClient.findMany() answers no product categories', () => {
      let result: unknown;

      beforeAll(async () => {
        productCategoryServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ productCategories: [] }),
        );

        result = await productCategoryHttpController.searchProductCategories(
          ProductFixtures.anyProduct.storeId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an empty page', () => {
        const expected: ProductCategoryPage = {
          items: [],
          page: 1,
          pageSize: 10,
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and productCategoryServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidProductQuery;

        productCategoryServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productCategoryHttpController.searchProductCategories(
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

  describe('.updateProductCategory', () => {
    describe('having every field', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productCategory: ProductFixtures.anyProductCategory,
            }),
          );

          result = await productCategoryHttpController.updateProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategory.id,
            ProductFixtures.anyProductCategoryCreation,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryServiceClient.update() with the deadline', () => {
          expect(
            productCategoryServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              description: 'Everything with sleeves',
              handle: 'shirts',
              id: ProductFixtures.anyProductCategory.id,
              isActive: true,
              isInternal: false,
              name: 'Shirts',
              parentCategoryId: {
                value:
                  ProductFixtures.anyProductCategoryCreation.parentCategoryId,
              },
              rank: 3,
              storeId: ProductFixtures.anyProduct.storeId,
              taxClassId: {
                value: ProductFixtures.anyProductCategoryCreation.taxClassId,
              },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product category', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductCategory);
        });
      });
    });

    describe('having a null parent', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productCategory: ProductFixtures.anyProductCategory,
            }),
          );

          result = await productCategoryHttpController.updateProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategory.id,
            { parentCategoryId: null },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryServiceClient.update() with the deadline', () => {
          expect(
            productCategoryServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              description: undefined,
              handle: undefined,
              id: ProductFixtures.anyProductCategory.id,
              isActive: undefined,
              isInternal: undefined,
              name: undefined,
              parentCategoryId: {},
              rank: undefined,
              storeId: ProductFixtures.anyProduct.storeId,
              taxClassId: undefined,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product category', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductCategory);
        });
      });
    });

    describe('having a null tax class', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productCategory: ProductFixtures.anyProductCategory,
            }),
          );

          result = await productCategoryHttpController.updateProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategory.id,
            { taxClassId: null },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryServiceClient.update() with the deadline', () => {
          expect(
            productCategoryServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              description: undefined,
              handle: undefined,
              id: ProductFixtures.anyProductCategory.id,
              isActive: undefined,
              isInternal: undefined,
              name: undefined,
              parentCategoryId: undefined,
              rank: undefined,
              storeId: ProductFixtures.anyProduct.storeId,
              taxClassId: {},
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product category', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductCategory);
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productCategory: ProductFixtures.anyProductCategory,
            }),
          );

          result = await productCategoryHttpController.updateProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategory.id,
            { name: 'Shirts' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryServiceClient.update() with the deadline', () => {
          expect(
            productCategoryServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              description: undefined,
              handle: undefined,
              id: ProductFixtures.anyProductCategory.id,
              isActive: undefined,
              isInternal: undefined,
              name: 'Shirts',
              parentCategoryId: undefined,
              rank: undefined,
              storeId: ProductFixtures.anyProduct.storeId,
              taxClassId: undefined,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product category', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductCategory);
        });
      });
    });

    describe('when called, and productCategoryServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductCategoryNotFound;

        productCategoryServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productCategoryHttpController.updateProductCategory(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCategory.id,
            ProductFixtures.anyProductCategoryCreation,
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
