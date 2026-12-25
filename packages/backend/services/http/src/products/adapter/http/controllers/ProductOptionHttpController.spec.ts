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
import { type ProductOptionPage } from '@pimiento/backend-http';
import {
  type CreateManyProductOptionRequest,
  type CreateManyProductOptionResponse,
  type DeleteManyProductOptionRequest,
  type DeleteManyProductOptionResponse,
  type ProductOptionFindQuery,
  type FindManyProductOptionResponse,
  type UpdateProductOptionRequest,
  type UpdateProductOptionResponse,
  type ProductOptionServiceClient,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { type ProductOptionSearchParameters } from '../models/ProductOptionSearchParameters.js';
import { ProductOptionHttpController } from './ProductOptionHttpController.js';

const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface PaginatedProductOptionFindQuery {
  filters: {
    ids: string[];
    isExclusive: boolean | undefined;
    storeIds: string[];
    titleLike: string | undefined;
  };
  pagination: { page: number; pageSize: number };
}

interface ProductOptionServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyProductOptionRequest,
      CreateManyProductOptionResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyProductOptionRequest,
      DeleteManyProductOptionResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<ProductOptionFindQuery, FindManyProductOptionResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateProductOptionRequest, UpdateProductOptionResponse>
  >;
}

describe(ProductOptionHttpController, () => {
  let productOptionServiceClientMock: ProductOptionServiceClientMock;
  let productOptionHttpController: ProductOptionHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    productOptionServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    productOptionHttpController = new ProductOptionHttpController(
      productOptionServiceClientMock as unknown as ProductOptionServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createProductOption', () => {
    describe('having a title and values', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionServiceClientMock.createMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              productOptions: [ProductFixtures.anyProductOption],
            }),
          );

          result = await productOptionHttpController.createProductOption(
            ProductFixtures.anyProduct.storeId,
            { title: 'Size', values: ['S', 'M'] },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionServiceClient.createMany() with the deadline', () => {
          expect(
            productOptionServiceClientMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              productOptions: [{ title: 'Size', values: ['S', 'M'] }],
              storeId: ProductFixtures.anyProduct.storeId,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the created product option', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductOption);
        });
      });
    });

    describe('when called, and productOptionServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductStoreNotFound;

        productOptionServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productOptionHttpController.createProductOption(
            ProductFixtures.anyProduct.storeId,
            { title: 'Size', values: ['S', 'M'] },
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

  describe('.deleteProductOption', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        productOptionServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await productOptionHttpController.deleteProductOption(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProductOption.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productOptionServiceClient.deleteMany() with the deadline', () => {
        expect(
          productOptionServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [ProductFixtures.anyProductOption.id],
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

    describe('when called, and productOptionServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductOptionInUse;

        productOptionServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productOptionHttpController.deleteProductOption(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductOption.id,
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

  describe('.searchProductOptions', () => {
    describe.each<
      [string, ProductOptionSearchParameters, PaginatedProductOptionFindQuery]
    >([
      [
        'no parameters',
        {},
        {
          filters: {
            ids: [],
            isExclusive: undefined,
            storeIds: [ProductFixtures.anyProduct.storeId],
            titleLike: undefined,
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
            isExclusive: undefined,
            storeIds: [ProductFixtures.anyProduct.storeId],
            titleLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'isExclusive false',
        { isExclusive: false },
        {
          filters: {
            ids: [],
            isExclusive: false,
            storeIds: [ProductFixtures.anyProduct.storeId],
            titleLike: undefined,
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'isExclusive true, a titleLike, a page and a page size',
        { isExclusive: true, page: 3, pageSize: 50, titleLike: 'siz' },
        {
          filters: {
            ids: [],
            isExclusive: true,
            storeIds: [ProductFixtures.anyProduct.storeId],
            titleLike: 'siz',
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: ProductOptionSearchParameters,
        expectedRequest: PaginatedProductOptionFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productOptionServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                productOptions: [ProductFixtures.anyProductOption],
              }),
            );

            result = await productOptionHttpController.searchProductOptions(
              ProductFixtures.anyProduct.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productOptionServiceClient.findMany() with the deadline', () => {
            expect(
              productOptionServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return a page of product options', () => {
            const expected: ProductOptionPage = {
              items: [ProductFixtures.anyHttpProductOption],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and productOptionServiceClient.findMany() answers no product options', () => {
      let result: unknown;

      beforeAll(async () => {
        productOptionServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ productOptions: [] }),
        );

        result = await productOptionHttpController.searchProductOptions(
          ProductFixtures.anyProduct.storeId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an empty page', () => {
        const expected: ProductOptionPage = {
          items: [],
          page: 1,
          pageSize: 10,
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and productOptionServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidProductQuery;

        productOptionServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productOptionHttpController.searchProductOptions(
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

  describe('.updateProductOption', () => {
    describe('having a title', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productOption: ProductFixtures.anyProductOption,
            }),
          );

          result = await productOptionHttpController.updateProductOption(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductOption.id,
            { title: 'Size' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionServiceClient.update() with the deadline', () => {
          expect(
            productOptionServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              id: ProductFixtures.anyProductOption.id,
              storeId: ProductFixtures.anyProduct.storeId,
              title: 'Size',
              values: undefined,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product option', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductOption);
        });
      });
    });

    describe('having a kept value and a new value', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productOption: ProductFixtures.anyProductOption,
            }),
          );

          result = await productOptionHttpController.updateProductOption(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductOption.id,
            { values: [{ id: 'value-id', value: 'S' }, { value: 'M' }] },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionServiceClient.update() with the deadline', () => {
          expect(
            productOptionServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              id: ProductFixtures.anyProductOption.id,
              storeId: ProductFixtures.anyProduct.storeId,
              title: undefined,
              values: {
                values: [{ id: 'value-id', value: 'S' }, { value: 'M' }],
              },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product option', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductOption);
        });
      });
    });

    describe('when called, and productOptionServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductOptionNotFound;

        productOptionServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productOptionHttpController.updateProductOption(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProductOption.id,
            { title: 'Size' },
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
