import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type ProductServiceClient,
  ProductStatus,
  type ProductVariantServiceClient,
} from '@pimiento/backend-product-grpc';

import { ProductServiceUnavailableError } from '../../../application/models/ProductServiceUnavailableError.js';
import { ProductCatalogGrpcAdapter } from './ProductCatalogGrpcAdapter.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

type UnaryCallback = (error: Error | null, response?: unknown) => void;

function answer(
  error: Error | null,
  response?: unknown,
): (
  request: unknown,
  metadata: unknown,
  options: unknown,
  callback: UnaryCallback,
) => object {
  return (
    _request: unknown,
    _metadata: unknown,
    _options: unknown,
    callback: UnaryCallback,
  ): object => {
    callback(error, response);

    return {};
  };
}

function readRequests(findManyMock: ReturnType<typeof vitest.fn>): unknown[] {
  return findManyMock.mock.calls.map(
    ([request]: unknown[]): unknown => request,
  );
}

describe(ProductCatalogGrpcAdapter, () => {
  let productServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let productVariantServiceClientFindManyMock: ReturnType<typeof vitest.fn>;
  let productCatalogGrpcAdapter: ProductCatalogGrpcAdapter;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    productServiceClientFindManyMock = vitest.fn();
    productVariantServiceClientFindManyMock = vitest.fn();
    productCatalogGrpcAdapter = new ProductCatalogGrpcAdapter(
      {
        findMany: productServiceClientFindManyMock,
      } as unknown as ProductServiceClient,
      {
        findMany: productVariantServiceClientFindManyMock,
      } as unknown as ProductVariantServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.findProducts', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productCatalogGrpcAdapter.findProducts(
            [],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(readRequests(productServiceClientFindManyMock)).toStrictEqual(
            [],
          );
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having products with each kind of thumbnail', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productServiceClientFindManyMock.mockImplementationOnce(
            answer(null, {
              products: [
                {
                  effectiveTaxClass: {
                    productCategoryId: 'category',
                    taxClassId: 'taxClass',
                  },
                  id: 'p1',
                  images: [
                    { id: 'image', rank: 0, url: 'https://example.com/1.png' },
                  ],
                  shippingProfileId: 'profile',
                  status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
                  thumbnail: 'https://example.com/2.png',
                  title: 'Book',
                },
                {
                  id: 'p2',
                  images: [
                    { id: 'image', rank: 0, url: 'https://example.com/1.png' },
                  ],
                  shippingProfileId: undefined,
                  status: ProductStatus.PRODUCT_STATUS_DRAFT,
                  thumbnail: undefined,
                  title: 'Book',
                },
                {
                  id: 'p3',
                  images: [],
                  shippingProfileId: undefined,
                  status: ProductStatus.PRODUCT_STATUS_REJECTED,
                  thumbnail: undefined,
                  title: 'Book',
                },
              ],
            }),
          );
          result = await productCatalogGrpcAdapter.findProducts(
            ['p1', 'p2', 'p3'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(readRequests(productServiceClientFindManyMock)).toStrictEqual([
            {
              filters: { ids: ['p1', 'p2', 'p3'], statuses: [], storeIds: [] },
            },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            {
              id: 'p1',
              isPublished: true,
              shippingProfileId: 'profile',
              taxClassId: 'taxClass',
              thumbnail: 'https://example.com/2.png',
              title: 'Book',
            },
            {
              id: 'p2',
              isPublished: false,
              shippingProfileId: null,
              taxClassId: null,
              thumbnail: 'https://example.com/1.png',
              title: 'Book',
            },
            {
              id: 'p3',
              isPublished: false,
              shippingProfileId: null,
              taxClassId: null,
              thumbnail: null,
              title: 'Book',
            },
          ]);
        });
      });
    });

    describe('having more ids than one call takes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productServiceClientFindManyMock
            .mockImplementationOnce(answer(null, { products: [] }))
            .mockImplementationOnce(
              answer(null, {
                products: [
                  {
                    id: '9',
                    images: [],
                    shippingProfileId: undefined,
                    status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
                    thumbnail: undefined,
                    title: 'Book',
                  },
                ],
              }),
            );
          result = await productCatalogGrpcAdapter.findProducts(
            ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(readRequests(productServiceClientFindManyMock)).toStrictEqual([
            {
              filters: {
                ids: ['1', '2', '3', '4', '5', '6', '7', '8'],
                statuses: [],
                storeIds: [],
              },
            },
            { filters: { ids: ['9'], statuses: [], storeIds: [] } },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            {
              id: '9',
              isPublished: true,
              shippingProfileId: null,
              taxClassId: null,
              thumbnail: null,
              title: 'Book',
            },
          ]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await productCatalogGrpcAdapter.findProducts(
              ['p1'],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductServiceUnavailableError', () => {
          expect(ProductServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.findProductVariants', () => {
    describe('having no ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productCatalogGrpcAdapter.findProductVariants(
            [],
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(productVariantServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having no store ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productCatalogGrpcAdapter.findProductVariants(
            ['v1'],
            [],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call the service', () => {
          expect(
            readRequests(productVariantServiceClientFindManyMock),
          ).toStrictEqual([]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having product variants with and without optional fields', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantServiceClientFindManyMock.mockImplementationOnce(
            answer(null, {
              productVariants: [
                {
                  id: 'v1',
                  priceSetId: 'set',
                  productId: 'p1',
                  sku: 'SKU',
                  storeId: 'store',
                  thumbnail: 'https://example.com/1.png',
                  title: 'Paperback',
                },
                {
                  id: 'v1',
                  priceSetId: 'set',
                  productId: 'p1',
                  sku: undefined,
                  storeId: 'store',
                  thumbnail: undefined,
                  title: 'Paperback',
                },
              ],
            }),
          );
          result = await productCatalogGrpcAdapter.findProductVariants(
            ['v1'],
            ['store'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the expected requests', () => {
          expect(
            readRequests(productVariantServiceClientFindManyMock),
          ).toStrictEqual([
            { filters: { ids: ['v1'], productIds: [], storeIds: ['store'] } },
          ]);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual([
            {
              id: 'v1',
              priceSetId: 'set',
              productId: 'p1',
              sku: 'SKU',
              storeId: 'store',
              thumbnail: 'https://example.com/1.png',
              title: 'Paperback',
            },
            {
              id: 'v1',
              priceSetId: 'set',
              productId: 'p1',
              sku: null,
              storeId: 'store',
              thumbnail: null,
              title: 'Paperback',
            },
          ]);
        });
      });
    });

    describe('having a call that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          productVariantServiceClientFindManyMock.mockImplementationOnce(
            answer(new Error('failed')),
          );
          try {
            await productCatalogGrpcAdapter.findProductVariants(
              ['v1'],
              ['store'],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ProductServiceUnavailableError', () => {
          expect(ProductServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('having a deadline that passes between two batches', () => {
    describe('when .findProducts is called', () => {
      let remainingMilliseconds: number[];

      beforeAll(async () => {
        remainingMilliseconds = [];

        productServiceClientFindManyMock.mockImplementation(
          (
            _request: unknown,
            _metadata: unknown,
            { deadline }: { deadline: number },
            callback: UnaryCallback,
          ): object => {
            remainingMilliseconds.push(deadline - Date.now());
            vitest.setSystemTime(new Date('2026-12-31T10:00:05.000Z'));
            callback(null, { products: [] });

            return {};
          },
        );

        await productCatalogGrpcAdapter.findProducts(
          Array.from({ length: 9 }, (_: unknown, index: number): string =>
            String(index),
          ),
          DEADLINE_FIXTURE,
        );
      });

      afterAll(() => {
        productServiceClientFindManyMock.mockReset();
        vitest.setSystemTime(new Date('2026-12-31T10:00:00.000Z'));
      });

      it('should give the second call no time', () => {
        expect(remainingMilliseconds).toStrictEqual([4000, 0]);
      });
    });
  });
});
