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
import { type ProductVariantPage } from '@pimiento/backend-http';
import {
  type FindManyPriceResponse,
  type PriceFindQuery,
  type PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import {
  type CreateManyProductVariantRequest,
  type CreateManyProductVariantResponse,
  type DeleteManyProductVariantRequest,
  type DeleteManyProductVariantResponse,
  type ProductVariantFindQuery,
  type FindManyProductVariantResponse,
  type UpdateProductVariantRequest,
  type UpdateProductVariantResponse,
  type ProductVariantServiceClient,
  type FindOneProductResponse,
  type ProductFindQuery,
  type ProductServiceClient,
  type ProductVariant,
} from '@pimiento/backend-product-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { PriceFixtures } from '../../../../prices/adapter/http/fixtures/PriceFixtures.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { buildGrpcUpdateProductVariantRequest } from '../calculations/buildGrpcUpdateProductVariantRequest.js';
import { ProductFixtures } from '../fixtures/ProductFixtures.js';
import { type ProductVariantSearchParameters } from '../models/ProductVariantSearchParameters.js';
import { ProductVariantHttpController } from './ProductVariantHttpController.js';

const GRPC_TIMEOUT_MILLISECONDS: number = 5000;
const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface PaginatedProductVariantFindQuery {
  filters: { ids: string[]; productIds: string[]; storeIds: string[] };
  pagination: { page: number; pageSize: number };
}

interface PriceServiceClientMock {
  findMany: Mock<GrpcUnaryMethod<PriceFindQuery, FindManyPriceResponse>>;
}

interface ProductServiceClientMock {
  findOne: Mock<GrpcUnaryMethod<ProductFindQuery, FindOneProductResponse>>;
}

interface ProductVariantServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyProductVariantRequest,
      CreateManyProductVariantResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyProductVariantRequest,
      DeleteManyProductVariantResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<ProductVariantFindQuery, FindManyProductVariantResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateProductVariantRequest, UpdateProductVariantResponse>
  >;
}

describe(ProductVariantHttpController, () => {
  let productVariantServiceClientMock: ProductVariantServiceClientMock;
  let priceServiceClientMock: PriceServiceClientMock;
  let productServiceClientMock: ProductServiceClientMock;
  let productVariantHttpController: ProductVariantHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    priceServiceClientMock = { findMany: vitest.fn() };
    productServiceClientMock = { findOne: vitest.fn() };
    productVariantServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    productVariantHttpController = new ProductVariantHttpController(
      priceServiceClientMock as unknown as PriceServiceClient,
      productServiceClientMock as unknown as ProductServiceClient,
      productVariantServiceClientMock as unknown as ProductVariantServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createProductVariant', () => {
    describe('having every field', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantServiceClientMock.createMany.mockImplementationOnce(
            answerGrpcUnaryWith({
              productVariants: [ProductFixtures.anyProductVariant],
            }),
          );

          result = await productVariantHttpController.createProductVariant(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            ProductFixtures.anyProductVariantCreation,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantServiceClient.createMany() with the deadline', () => {
          expect(
            productVariantServiceClientMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              productId: ProductFixtures.anyProduct.id,
              productVariants: [ProductFixtures.anyCreateProductVariant],
              storeId: ProductFixtures.anyProduct.storeId,
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should not call priceServiceClient.findMany()', () => {
          expect(priceServiceClientMock.findMany).not.toHaveBeenCalled();
        });

        it('should return the created product variant', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductVariant);
        });
      });
    });

    describe('when called, and productVariantServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture =
          GrpcServiceErrorFixtures.withInvalidProductVariantOptions;

        productVariantServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productVariantHttpController.createProductVariant(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            ProductFixtures.anyProductVariantCreation,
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

  describe('.deleteProductVariant', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        productVariantServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await productVariantHttpController.deleteProductVariant(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProduct.id,
          ProductFixtures.anyProductVariant.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productVariantServiceClient.deleteMany() with the deadline', () => {
        expect(
          productVariantServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [ProductFixtures.anyProductVariant.id],
            productId: ProductFixtures.anyProduct.id,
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

    describe('when called, and productVariantServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductVariantNotFound;

        productVariantServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productVariantHttpController.deleteProductVariant(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            ProductFixtures.anyProductVariant.id,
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

  describe('.searchProductVariants', () => {
    describe.each<
      [string, ProductVariantSearchParameters, PaginatedProductVariantFindQuery]
    >([
      [
        'no parameters',
        {},
        {
          filters: {
            ids: [],
            productIds: [ProductFixtures.anyProduct.id],
            storeIds: [ProductFixtures.anyProduct.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'two ids, a page and a page size',
        { ids: ['a', 'b'], page: 3, pageSize: 50 },
        {
          filters: {
            ids: ['a', 'b'],
            productIds: [ProductFixtures.anyProduct.id],
            storeIds: [ProductFixtures.anyProduct.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: ProductVariantSearchParameters,
        expectedRequest: PaginatedProductVariantFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productVariantServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                productVariants: [ProductFixtures.anyProductVariant],
              }),
            );
            priceServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({ prices: [PriceFixtures.anyPrice] }),
            );

            result = await productVariantHttpController.searchProductVariants(
              ProductFixtures.anyProduct.storeId,
              ProductFixtures.anyProduct.id,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productVariantServiceClient.findMany() with the deadline', () => {
            expect(
              productVariantServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should call priceServiceClient.findMany() with the deadline', () => {
            expect(
              priceServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: {
                  priceSetIds: [ProductFixtures.anyProductVariant.priceSetId],
                },
              },
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should not call productServiceClient.findOne()', () => {
            expect(productServiceClientMock.findOne).not.toHaveBeenCalled();
          });

          it('should return a page of product variants', () => {
            const expected: ProductVariantPage = {
              items: [ProductFixtures.anyHttpProductVariant],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and productVariantServiceClient.findMany() answers two product variants with their own prices', () => {
      let anotherProductVariantFixture: ProductVariant;
      let result: unknown;

      beforeAll(async () => {
        anotherProductVariantFixture = {
          ...ProductFixtures.anyProductVariant,
          id: 'another-variant-id',
          priceSetId: 'another-price-set-id',
        };

        productVariantServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            productVariants: [
              ProductFixtures.anyProductVariant,
              anotherProductVariantFixture,
            ],
          }),
        );
        priceServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            prices: [
              {
                ...PriceFixtures.anyPrice,
                priceSetId: anotherProductVariantFixture.priceSetId,
                value: 2000n,
              },
              PriceFixtures.anyPrice,
            ],
          }),
        );

        result = await productVariantHttpController.searchProductVariants(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProduct.id,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return each product variant with the prices of its price set', () => {
        const expected: ProductVariantPage = {
          items: [
            ProductFixtures.anyHttpProductVariant,
            {
              ...ProductFixtures.anyHttpProductVariant,
              id: anotherProductVariantFixture.id,
              priceSet: {
                id: anotherProductVariantFixture.priceSetId,
                prices: [{ currencyCode: 'usd', decimals: 2, value: 2000 }],
              },
            },
          ],
          page: 1,
          pageSize: 10,
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and productVariantServiceClient.findMany() answers no product variants', () => {
      let result: unknown;

      beforeAll(async () => {
        productVariantServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ productVariants: [] }),
        );
        productServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ product: ProductFixtures.anyProduct }),
        );

        result = await productVariantHttpController.searchProductVariants(
          ProductFixtures.anyProduct.storeId,
          ProductFixtures.anyProduct.id,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call productServiceClient.findOne() with the deadline', () => {
        expect(
          productServiceClientMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              ids: [ProductFixtures.anyProduct.id],
              statuses: [],
              storeIds: [ProductFixtures.anyProduct.storeId],
            },
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should not call priceServiceClient.findMany()', () => {
        expect(priceServiceClientMock.findMany).not.toHaveBeenCalled();
      });

      it('should return an empty page', () => {
        const expected: ProductVariantPage = {
          items: [],
          page: 1,
          pageSize: 10,
        };

        expect(result).toStrictEqual(expected);
      });
    });

    describe('when called, and productServiceClient.findOne() answers no product', () => {
      let thrown: unknown;

      beforeAll(async () => {
        productVariantServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ productVariants: [] }),
        );
        productServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await productVariantHttpController.searchProductVariants(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            {},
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

    describe('when called, and priceServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withUnavailable;

        productVariantServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            productVariants: [ProductFixtures.anyProductVariant],
          }),
        );
        priceServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productVariantHttpController.searchProductVariants(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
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

    describe('when called, and productVariantServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidProductQuery;

        productVariantServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productVariantHttpController.searchProductVariants(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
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

  describe('.updateProductVariant', () => {
    describe('having a title and a null sku', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantServiceClientMock.update.mockImplementationOnce(
            answerGrpcUnaryWith({
              productVariant: ProductFixtures.anyProductVariant,
            }),
          );
          priceServiceClientMock.findMany.mockImplementationOnce(
            answerGrpcUnaryWith({ prices: [PriceFixtures.anyPrice] }),
          );

          result = await productVariantHttpController.updateProductVariant(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            ProductFixtures.anyProductVariant.id,
            { sku: null, title: 'Small' },
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantServiceClient.update() with the deadline', () => {
          expect(
            productVariantServiceClientMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            buildGrpcUpdateProductVariantRequest(
              {
                id: ProductFixtures.anyProductVariant.id,
                productId: ProductFixtures.anyProduct.id,
                storeId: ProductFixtures.anyProduct.storeId,
              },
              { sku: null, title: 'Small' },
            ),
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should call priceServiceClient.findMany() with the deadline', () => {
          expect(
            priceServiceClientMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              filters: {
                priceSetIds: [ProductFixtures.anyProductVariant.priceSetId],
              },
            },
            new Metadata(),
            { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
            expect.any(Function),
          );
        });

        it('should return the updated product variant', () => {
          expect(result).toStrictEqual(ProductFixtures.anyHttpProductVariant);
        });
      });
    });

    describe('when called, and productVariantServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withProductVariantNotFound;

        productVariantServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await productVariantHttpController.updateProductVariant(
            ProductFixtures.anyProduct.storeId,
            ProductFixtures.anyProduct.id,
            ProductFixtures.anyProductVariant.id,
            { sku: null, title: 'Small' },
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
