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
import { type ProductPage } from '@pimiento/backend-http';
import {
  type CreateManyProductRequest,
  type CreateManyProductResponse,
  type DeleteManyProductRequest,
  type DeleteManyProductResponse,
  type ProductFindQuery,
  type FindManyProductResponse,
  type UpdateProductRequest,
  type UpdateProductResponse,
  type ProductServiceClient,
  ProductStatus,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { buildGrpcUpdateProductRequest } from '../calculations/buildGrpcUpdateProductRequest.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { type ProductSearchParameters } from '../models/ProductSearchParameters.js';
import { ProductHttpController } from './ProductHttpController.js';

const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface PaginatedProductFindQuery {
  filters: {
    ids: string[];
    statuses: ProductStatus[];
    storeIds: string[];
    titleLike: string | undefined;
  };
  pagination: { page: number; pageSize: number };
}

interface ProductServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyProductRequest, CreateManyProductResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyProductRequest, DeleteManyProductResponse>
  >;
  findMany: Mock<GrpcUnaryMethod<ProductFindQuery, FindManyProductResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateProductRequest, UpdateProductResponse>>;
}

describe(ProductHttpController, () => {
  let productServiceClientMock: ProductServiceClientMock;
  let productHttpController: ProductHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    productServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    productHttpController = new ProductHttpController(
      productServiceClientMock as unknown as ProductServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createProduct', () => {
    describe('having every field', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productServiceClientMock.createMany.mockImplementationOnce(
            answerGrpcUnaryWith({ products: [ProductFixtures.anyProduct] }),
          );

          result = await productHttpController.createProduct(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCreation,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productServiceClient.createMany() with the deadline', () => {
          expect(
            productServiceClientMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              products: [ProductFixtures.anyCreateProduct],
              storeId: ProductFixtures.anyProduct.storeId,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the created product', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProduct);
        });
      });
    });

    describe('when called, and productServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductHandleAlreadyUsed;

        productServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productHttpController.createProduct(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductCreation,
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

  describe('.deleteProduct', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        productServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await productHttpController.deleteProduct(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProduct.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productServiceClient.deleteMany() with the deadline', () => {
        expect(
          productServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [ProductFixtures.anyProduct.id],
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

    describe('when called, and productServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductNotFound;

        productServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productHttpController.deleteProduct(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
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

  describe('.searchProducts', () => {
    describe.each<[string, ProductSearchParameters, PaginatedProductFindQuery]>(
      [
        [
          'no parameters',
          {},
          {
            filters: {
              ids: [],
              statuses: [],
              storeIds: [ProductFixtures.anyProduct.storeId],
              titleLike: undefined,
            },
            pagination: { page: 1, pageSize: 10 },
          },
        ],
        [
          'one id and one status',
          { ids: 'a', statuses: 'draft' },
          {
            filters: {
              ids: ['a'],
              statuses: [ProductStatus.PRODUCT_STATUS_DRAFT],
              storeIds: [ProductFixtures.anyProduct.storeId],
              titleLike: undefined,
            },
            pagination: { page: 1, pageSize: 10 },
          },
        ],
        [
          'two ids and two statuses',
          { ids: ['a', 'b'], statuses: ['published', 'rejected'] },
          {
            filters: {
              ids: ['a', 'b'],
              statuses: [
                ProductStatus.PRODUCT_STATUS_PUBLISHED,
                ProductStatus.PRODUCT_STATUS_REJECTED,
              ],
              storeIds: [ProductFixtures.anyProduct.storeId],
              titleLike: undefined,
            },
            pagination: { page: 1, pageSize: 10 },
          },
        ],
        [
          'a titleLike, a page and a page size',
          { page: 3, pageSize: 50, titleLike: 'shi' },
          {
            filters: {
              ids: [],
              statuses: [],
              storeIds: [ProductFixtures.anyProduct.storeId],
              titleLike: 'shi',
            },
            pagination: { page: 3, pageSize: 50 },
          },
        ],
      ],
    )(
      'having %s',
      (
        _: string,
        parametersFixture: ProductSearchParameters,
        expectedRequest: PaginatedProductFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({ products: [ProductFixtures.anyProduct] }),
            );

            result = await productHttpController.searchProducts(
              ProductFixtures.anyProduct.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productServiceClient.findMany() with the deadline', () => {
            expect(
              productServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return a page of products', () => {
            const expected: ProductPage = {
              items: [ProductFixtures.anyHttpProduct],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and productServiceClient.findMany() answers no products', () => {
      let result: unknown;

      beforeAll(async () => {
        productServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ products: [] }),
        );

        result = await productHttpController.searchProducts(
          ProductFixtures.anyProduct.storeId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an empty page', () => {
        const expected: ProductPage = { items: [], page: 1, pageSize: 10 };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and productServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidProductQuery;

        productServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productHttpController.searchProducts(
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

  describe('.updateProduct', () => {
    describe('having a title and a null subtitle', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({ product: ProductFixtures.anyProduct }),
          );

          result = await productHttpController.updateProduct(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            { subtitle: null, title: 'Plain shirt' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productServiceClient.update() with the deadline', () => {
          expect(
            productServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            buildGrpcUpdateProductRequest(
              ProductFixtures.anyProduct.storeId,
              ProductFixtures.anyProduct.id,
              { subtitle: null, title: 'Plain shirt' },
            ),
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProduct);
        });
      });
    });

    describe('when called, and productServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductNotFound;

        productServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productHttpController.updateProduct(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            { subtitle: null, title: 'Plain shirt' },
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
