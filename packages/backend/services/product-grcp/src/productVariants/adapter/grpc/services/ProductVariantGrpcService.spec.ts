import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type ProductVariant,
  type ProductVariantFindQuery,
  type ProductVariantManagementInputPort,
} from '@pimiento/backend-product-application';
import {
  type ProductVariant as ProductVariantMessage,
  type ProductVariantFindQuery as ProductVariantFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { ProductVariantGrpcService } from './ProductVariantGrpcService.js';

const ENTITY_FIXTURE: ProductVariant = {
  barcode: 'barcode',
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  ean: 'ean',
  height: 1,
  hsCode: '620520',
  id: '10000000-0000-4000-8000-000000000001',
  imageIds: ['i'],
  length: 2,
  material: 'Linen',
  midCode: 'ES1',
  optionValueIds: ['v'],
  originCountry: 'ES',
  priceSetId: 'p',
  productId: '10000000-0000-4000-8000-000000000004',
  rank: 1,
  sku: 'sku',
  storeId: '10000000-0000-4000-8000-000000000002',
  thumbnail: 'thumbnail',
  title: 'S',
  upc: 'upc',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  weight: 3,
  width: 0,
};
const MESSAGE_FIXTURE: ProductVariantMessage = {
  barcode: 'barcode',
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  ean: 'ean',
  height: 1,
  hsCode: '620520',
  id: '10000000-0000-4000-8000-000000000001',
  imageIds: ['i'],
  length: 2,
  material: 'Linen',
  midCode: 'ES1',
  optionValueIds: ['v'],
  originCountry: 'ES',
  priceSetId: 'p',
  productId: '10000000-0000-4000-8000-000000000004',
  rank: 1,
  sku: 'sku',
  storeId: '10000000-0000-4000-8000-000000000002',
  thumbnail: 'thumbnail',
  title: 'S',
  upc: 'upc',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  weight: 3,
  width: 0,
};

describe(ProductVariantGrpcService, () => {
  let productVariantManagementInputPortMock: Mocked<
    Pick<
      ProductVariantManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let productVariantGrpcService: ProductVariantGrpcService;

  beforeAll(() => {
    productVariantManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productVariantGrpcService = new ProductVariantGrpcService(
      productVariantManagementInputPortMock as Partial<
        Mocked<ProductVariantManagementInputPort>
      > as Mocked<ProductVariantManagementInputPort>,
    );
  });

  describe('.createMany', () => {
    describe('having a product variant with every field', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantManagementInputPortMock.createMany.mockResolvedValueOnce(
            [ENTITY_FIXTURE],
          );

          result = await productVariantGrpcService.createMany({
            request: {
              productId: ENTITY_FIXTURE.productId,
              productVariants: [
                {
                  barcode: 'barcode',
                  ean: 'ean',
                  height: 1,
                  hsCode: '620520',
                  imageIds: ['i'],
                  length: 2,
                  material: 'Linen',
                  midCode: 'ES1',
                  optionValueIds: ['v'],
                  originCountry: 'ES',
                  priceSet: {
                    prices: [
                      { currencyCode: 'usd', decimals: 2, value: 1050n },
                    ],
                  },
                  rank: 1,
                  sku: 'sku',
                  thumbnail: 'thumbnail',
                  title: 'S',
                  upc: 'upc',
                  weight: 3,
                  width: 0,
                },
              ],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantManagementInputPort.createMany()', () => {
          expect(
            productVariantManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith({
            productId: ENTITY_FIXTURE.productId,
            productVariants: [
              {
                barcode: 'barcode',
                ean: 'ean',
                height: 1,
                hsCode: '620520',
                imageIds: ['i'],
                length: 2,
                material: 'Linen',
                midCode: 'ES1',
                optionValueIds: ['v'],
                originCountry: 'ES',
                priceSet: {
                  prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
                },
                rank: 1,
                sku: 'sku',
                thumbnail: 'thumbnail',
                title: 'S',
                upc: 'upc',
                weight: 3,
                width: 0,
              },
            ],
            storeId: ENTITY_FIXTURE.storeId,
          });
        });

        it('should return the product variants', () => {
          expect(result).toStrictEqual({ productVariants: [MESSAGE_FIXTURE] });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productVariantManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productVariantGrpcService.createMany({
              request: {
                productId: ENTITY_FIXTURE.productId,
                productVariants: [
                  {
                    barcode: 'barcode',
                    ean: 'ean',
                    height: 1,
                    hsCode: '620520',
                    imageIds: ['i'],
                    length: 2,
                    material: 'Linen',
                    midCode: 'ES1',
                    optionValueIds: ['v'],
                    originCountry: 'ES',
                    priceSet: {
                      prices: [
                        { currencyCode: 'usd', decimals: 2, value: 1050n },
                      ],
                    },
                    rank: 1,
                    sku: 'sku',
                    thumbnail: 'thumbnail',
                    title: 'S',
                    upc: 'upc',
                    weight: 3,
                    width: 0,
                  },
                ],
                storeId: ENTITY_FIXTURE.storeId,
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the input port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having a product variant with required fields only', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantManagementInputPortMock.createMany.mockResolvedValueOnce(
            [ENTITY_FIXTURE],
          );

          result = await productVariantGrpcService.createMany({
            request: {
              productId: ENTITY_FIXTURE.productId,
              productVariants: [
                { imageIds: [], optionValueIds: [], title: 'S' },
              ],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantManagementInputPort.createMany()', () => {
          expect(
            productVariantManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith({
            productId: ENTITY_FIXTURE.productId,
            productVariants: [
              {
                barcode: null,
                ean: null,
                height: null,
                hsCode: null,
                imageIds: [],
                length: null,
                material: null,
                midCode: null,
                optionValueIds: [],
                originCountry: null,
                priceSet: { prices: [] },
                rank: 0,
                sku: null,
                thumbnail: null,
                title: 'S',
                upc: null,
                weight: null,
                width: null,
              },
            ],
            storeId: ENTITY_FIXTURE.storeId,
          });
        });

        it('should return the product variants', () => {
          expect(result).toStrictEqual({ productVariants: [MESSAGE_FIXTURE] });
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productVariantGrpcService.deleteMany({
            request: {
              ids: [ENTITY_FIXTURE.id],
              productId: ENTITY_FIXTURE.productId,
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantManagementInputPort.deleteMany()', () => {
          expect(
            productVariantManagementInputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [ENTITY_FIXTURE.id],
            productId: ENTITY_FIXTURE.productId,
            storeId: ENTITY_FIXTURE.storeId,
          });
        });

        it('should return an empty response', () => {
          expect(result).toStrictEqual({});
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productVariantManagementInputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productVariantGrpcService.deleteMany({
              request: {
                ids: [ENTITY_FIXTURE.id],
                productId: ENTITY_FIXTURE.productId,
                storeId: ENTITY_FIXTURE.storeId,
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the input port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<
      [string, ProductVariantFindQueryMessage, ProductVariantFindQuery]
    >([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], productIds: [], storeIds: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: { ids: ['a'], productIds: ['a'], storeIds: ['a'] },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: { ids: ['a'], productIds: ['a'], storeIds: ['a'] },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ProductVariantFindQueryMessage,
        expectedQuery: ProductVariantFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productVariantManagementInputPortMock.findMany.mockResolvedValueOnce(
              [ENTITY_FIXTURE],
            );

            result = await productVariantGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productVariantManagementInputPort.findMany()', () => {
            expect(
              productVariantManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the product variants', () => {
            expect(result).toStrictEqual({
              productVariants: [MESSAGE_FIXTURE],
            });
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe('having a query', () => {
      describe('when called, and there is a match', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantManagementInputPortMock.findOne.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productVariantGrpcService.findOne({
            request: {
              filters: {
                ids: [ENTITY_FIXTURE.id],
                productIds: [],
                storeIds: [],
              },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantManagementInputPort.findOne()', () => {
          expect(
            productVariantManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [ENTITY_FIXTURE.id] },
            pagination: undefined,
          });
        });

        it('should return the match', () => {
          expect(result).toStrictEqual({ productVariant: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await productVariantGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return an empty response', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having every field', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productVariantGrpcService.update({
            request: {
              barcode: { value: 'barcode' },
              ean: { value: 'ean' },
              height: { value: 1 },
              hsCode: { value: '620520' },
              id: ENTITY_FIXTURE.id,
              imageIds: { values: ['i'] },
              length: { value: 2 },
              material: { value: 'Linen' },
              midCode: { value: 'ES1' },
              optionValueIds: { values: ['v'] },
              originCountry: { value: 'ES' },
              priceSet: {
                prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
              },
              productId: ENTITY_FIXTURE.productId,
              rank: 2,
              sku: { value: 'sku' },
              storeId: ENTITY_FIXTURE.storeId,
              thumbnail: { value: 'thumbnail' },
              title: 'M',
              upc: { value: 'upc' },
              weight: { value: 3 },
              width: { value: 0 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantManagementInputPort.update()', () => {
          expect(
            productVariantManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            barcode: 'barcode',
            ean: 'ean',
            height: 1,
            hsCode: '620520',
            id: ENTITY_FIXTURE.id,
            imageIds: ['i'],
            length: 2,
            material: 'Linen',
            midCode: 'ES1',
            optionValueIds: ['v'],
            originCountry: 'ES',
            priceSet: {
              prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
            },
            productId: ENTITY_FIXTURE.productId,
            rank: 2,
            sku: 'sku',
            storeId: ENTITY_FIXTURE.storeId,
            thumbnail: 'thumbnail',
            title: 'M',
            upc: 'upc',
            weight: 3,
            width: 0,
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productVariant: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productVariantManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productVariantGrpcService.update({
              request: {
                barcode: { value: 'barcode' },
                ean: { value: 'ean' },
                height: { value: 1 },
                hsCode: { value: '620520' },
                id: ENTITY_FIXTURE.id,
                imageIds: { values: ['i'] },
                length: { value: 2 },
                material: { value: 'Linen' },
                midCode: { value: 'ES1' },
                optionValueIds: { values: ['v'] },
                originCountry: { value: 'ES' },
                priceSet: {
                  prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
                },
                productId: ENTITY_FIXTURE.productId,
                rank: 2,
                sku: { value: 'sku' },
                storeId: ENTITY_FIXTURE.storeId,
                thumbnail: { value: 'thumbnail' },
                title: 'M',
                upc: { value: 'upc' },
                weight: { value: 3 },
                width: { value: 0 },
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the input port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having cleared fields', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productVariantManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productVariantGrpcService.update({
            request: {
              barcode: {},
              ean: {},
              height: {},
              hsCode: {},
              id: ENTITY_FIXTURE.id,
              length: {},
              material: {},
              midCode: {},
              originCountry: {},
              productId: ENTITY_FIXTURE.productId,
              sku: {},
              storeId: ENTITY_FIXTURE.storeId,
              thumbnail: {},
              upc: {},
              weight: {},
              width: {},
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productVariantManagementInputPort.update()', () => {
          expect(
            productVariantManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            barcode: null,
            ean: null,
            height: null,
            hsCode: null,
            id: ENTITY_FIXTURE.id,
            length: null,
            material: null,
            midCode: null,
            originCountry: null,
            productId: ENTITY_FIXTURE.productId,
            sku: null,
            storeId: ENTITY_FIXTURE.storeId,
            thumbnail: null,
            upc: null,
            weight: null,
            width: null,
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productVariant: MESSAGE_FIXTURE });
        });
      });
    });
  });
});
