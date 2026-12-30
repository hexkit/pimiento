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
  ProductInvalidError,
  ProductStatus,
  type ClassifiedProduct,
  type ProductFindQuery,
  type ProductManagementInputPort,
} from '@pimiento/backend-product-application';
import {
  ProductStatus as ProductStatusMessage,
  type Product as ProductMessage,
  type ProductFindQuery as ProductFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { ProductGrpcService } from './ProductGrpcService.js';

const ENTITY_FIXTURE: ClassifiedProduct = {
  categoryIds: ['c'],
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  description: 'description',
  effectiveTaxClass: { productCategoryId: 'c', taxClassId: 'taxClassId' },
  handle: 'linen-shirt',
  height: 1,
  hsCode: '620520',
  id: '10000000-0000-4000-8000-000000000001',
  images: [{ id: 'i', rank: 0, url: 'https://a.example' }],
  length: 2,
  material: 'Linen',
  midCode: 'ES1',
  options: [{ optionId: 'o', valueIds: ['v'] }],
  originCountry: 'ES',
  shippingProfileId: 'shippingProfileId',
  status: ProductStatus.published,
  storeId: '10000000-0000-4000-8000-000000000002',
  subtitle: 'subtitle',
  tagIds: ['t'],
  thumbnail: 'thumbnail',
  title: 'Linen shirt',
  typeId: 'typeId',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  weight: 3,
  width: 0,
};
const MESSAGE_FIXTURE: ProductMessage = {
  categoryIds: ['c'],
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  description: 'description',
  effectiveTaxClass: { productCategoryId: 'c', taxClassId: 'taxClassId' },
  handle: 'linen-shirt',
  height: 1,
  hsCode: '620520',
  id: '10000000-0000-4000-8000-000000000001',
  images: [{ id: 'i', rank: 0, url: 'https://a.example' }],
  length: 2,
  material: 'Linen',
  midCode: 'ES1',
  options: [{ optionId: 'o', valueIds: ['v'] }],
  originCountry: 'ES',
  shippingProfileId: 'shippingProfileId',
  status: ProductStatusMessage.PRODUCT_STATUS_PUBLISHED,
  storeId: '10000000-0000-4000-8000-000000000002',
  subtitle: 'subtitle',
  tagIds: ['t'],
  thumbnail: 'thumbnail',
  title: 'Linen shirt',
  typeId: 'typeId',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  weight: 3,
  width: 0,
};

describe(ProductGrpcService, () => {
  let productManagementInputPortMock: Mocked<
    Pick<
      ProductManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let productGrpcService: ProductGrpcService;

  beforeAll(() => {
    productManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productGrpcService = new ProductGrpcService(
      productManagementInputPortMock as Partial<
        Mocked<ProductManagementInputPort>
      > as Mocked<ProductManagementInputPort>,
    );
  });

  describe('.createMany', () => {
    describe('having a product with every field', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productManagementInputPortMock.createMany.mockResolvedValueOnce([
            ENTITY_FIXTURE,
          ]);

          result = await productGrpcService.createMany({
            request: {
              products: [
                {
                  categoryIds: ['c'],
                  description: 'description',
                  handle: 'custom',
                  height: 1,
                  hsCode: '620520',
                  imageUrls: ['https://a.example'],
                  length: 2,
                  material: 'Linen',
                  midCode: 'ES1',
                  options: [
                    {
                      selection: {
                        $case: 'existing',
                        existing: { optionId: 'o', valueIds: ['v'] },
                      },
                    },
                    {
                      selection: {
                        $case: 'exclusive',
                        exclusive: { title: 'Engraving', values: ['Initials'] },
                      },
                    },
                  ],
                  originCountry: 'ES',
                  shippingProfileId: 'shippingProfileId',
                  status: ProductStatusMessage.PRODUCT_STATUS_PUBLISHED,
                  subtitle: 'subtitle',
                  tagIds: ['t'],
                  thumbnail: 'thumbnail',
                  title: 'Linen shirt',
                  typeId: 'typeId',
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

        it('should call productManagementInputPort.createMany()', () => {
          expect(
            productManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith({
            products: [
              {
                categoryIds: ['c'],
                description: 'description',
                handle: 'custom',
                height: 1,
                hsCode: '620520',
                imageUrls: ['https://a.example'],
                length: 2,
                material: 'Linen',
                midCode: 'ES1',
                options: [
                  { kind: 'existing', optionId: 'o', valueIds: ['v'] },
                  {
                    kind: 'exclusive',
                    title: 'Engraving',
                    values: ['Initials'],
                  },
                ],
                originCountry: 'ES',
                shippingProfileId: 'shippingProfileId',
                status: ProductStatus.published,
                subtitle: 'subtitle',
                tagIds: ['t'],
                thumbnail: 'thumbnail',
                title: 'Linen shirt',
                typeId: 'typeId',
                weight: 3,
                width: 0,
              },
            ],
            storeId: ENTITY_FIXTURE.storeId,
          });
        });

        it('should return the products', () => {
          expect(result).toStrictEqual({ products: [MESSAGE_FIXTURE] });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productGrpcService.createMany({
              request: {
                products: [
                  {
                    categoryIds: ['c'],
                    description: 'description',
                    handle: 'custom',
                    height: 1,
                    hsCode: '620520',
                    imageUrls: ['https://a.example'],
                    length: 2,
                    material: 'Linen',
                    midCode: 'ES1',
                    options: [
                      {
                        selection: {
                          $case: 'existing',
                          existing: { optionId: 'o', valueIds: ['v'] },
                        },
                      },
                      {
                        selection: {
                          $case: 'exclusive',
                          exclusive: {
                            title: 'Engraving',
                            values: ['Initials'],
                          },
                        },
                      },
                    ],
                    originCountry: 'ES',
                    shippingProfileId: 'shippingProfileId',
                    status: ProductStatusMessage.PRODUCT_STATUS_PUBLISHED,
                    subtitle: 'subtitle',
                    tagIds: ['t'],
                    thumbnail: 'thumbnail',
                    title: 'Linen shirt',
                    typeId: 'typeId',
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

    describe('having a product with required fields only', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productManagementInputPortMock.createMany.mockResolvedValueOnce([
            ENTITY_FIXTURE,
          ]);

          result = await productGrpcService.createMany({
            request: {
              products: [
                {
                  categoryIds: ['c'],
                  imageUrls: ['https://a.example'],
                  options: [],
                  status: ProductStatusMessage.PRODUCT_STATUS_UNSPECIFIED,
                  tagIds: ['t'],
                  title: 'Linen shirt',
                },
              ],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productManagementInputPort.createMany()', () => {
          expect(
            productManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith({
            products: [
              {
                categoryIds: ['c'],
                description: null,
                handle: null,
                height: null,
                hsCode: null,
                imageUrls: ['https://a.example'],
                length: null,
                material: null,
                midCode: null,
                options: [],
                originCountry: null,
                shippingProfileId: null,
                status: ProductStatus.draft,
                subtitle: null,
                tagIds: ['t'],
                thumbnail: null,
                title: 'Linen shirt',
                typeId: null,
                weight: null,
                width: null,
              },
            ],
            storeId: ENTITY_FIXTURE.storeId,
          });
        });

        it('should return the products', () => {
          expect(result).toStrictEqual({ products: [MESSAGE_FIXTURE] });
        });
      });
    });

    describe('having an option without selection', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await productGrpcService.createMany({
              request: {
                products: [
                  {
                    categoryIds: ['c'],
                    imageUrls: ['https://a.example'],
                    options: [{}],
                    status: ProductStatusMessage.PRODUCT_STATUS_DRAFT,
                    tagIds: ['t'],
                    title: 'Linen shirt',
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

        it('should throw a ProductInvalidError', () => {
          expect(ProductInvalidError.is(thrown)).toBe(true);
        });

        it('should not call productManagementInputPort.createMany()', () => {
          expect(
            productManagementInputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productGrpcService.deleteMany({
            request: {
              ids: [ENTITY_FIXTURE.id],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productManagementInputPort.deleteMany()', () => {
          expect(
            productManagementInputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [ENTITY_FIXTURE.id],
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
          productManagementInputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productGrpcService.deleteMany({
              request: {
                ids: [ENTITY_FIXTURE.id],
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
    describe.each<[string, ProductFindQueryMessage, ProductFindQuery]>([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], statuses: [], storeIds: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: ['a'],
            statuses: [ProductStatusMessage.PRODUCT_STATUS_PUBLISHED],
            storeIds: ['a'],
            titleLike: 'shirt',
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: ['a'],
            statuses: [ProductStatus.published],
            storeIds: ['a'],
            titleLike: 'shirt',
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
      [
        'an unspecified status only',
        {
          filters: {
            ids: [],
            statuses: [ProductStatusMessage.PRODUCT_STATUS_UNSPECIFIED],
            storeIds: [],
          },
        },
        { filters: { statuses: [] }, pagination: undefined },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ProductFindQueryMessage,
        expectedQuery: ProductFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productManagementInputPortMock.findMany.mockResolvedValueOnce([
              ENTITY_FIXTURE,
            ]);

            result = await productGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productManagementInputPort.findMany()', () => {
            expect(
              productManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the products', () => {
            expect(result).toStrictEqual({ products: [MESSAGE_FIXTURE] });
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
          productManagementInputPortMock.findOne.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productGrpcService.findOne({
            request: {
              filters: { ids: [ENTITY_FIXTURE.id], statuses: [], storeIds: [] },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productManagementInputPort.findOne()', () => {
          expect(
            productManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [ENTITY_FIXTURE.id] },
            pagination: undefined,
          });
        });

        it('should return the match', () => {
          expect(result).toStrictEqual({ product: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productManagementInputPortMock.findOne.mockResolvedValueOnce(null);

          result = await productGrpcService.findOne({ request: {} });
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
          productManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productGrpcService.update({
            request: {
              categoryIds: { values: ['c'] },
              categoryIdsToAdd: ['added-c'],
              categoryIdsToRemove: ['removed-c'],
              description: { value: 'description' },
              handle: 'custom',
              height: { value: 1 },
              hsCode: { value: '620520' },
              id: ENTITY_FIXTURE.id,
              imageUrls: { values: ['https://a.example'] },
              length: { value: 2 },
              material: { value: 'Linen' },
              midCode: { value: 'ES1' },
              options: {
                values: [
                  {
                    selection: {
                      $case: 'existing',
                      existing: { optionId: 'o', valueIds: ['v'] },
                    },
                  },
                  {
                    selection: {
                      $case: 'exclusive',
                      exclusive: { title: 'Engraving', values: ['Initials'] },
                    },
                  },
                ],
              },
              originCountry: { value: 'ES' },
              shippingProfileId: { value: 'shippingProfileId' },
              status: ProductStatusMessage.PRODUCT_STATUS_REJECTED,
              storeId: ENTITY_FIXTURE.storeId,
              subtitle: { value: 'subtitle' },
              tagIds: { values: ['t'] },
              tagIdsToAdd: ['added-t'],
              tagIdsToRemove: ['removed-t'],
              thumbnail: { value: 'thumbnail' },
              title: 'New',
              typeId: { value: 'typeId' },
              weight: { value: 3 },
              width: { value: 0 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productManagementInputPort.update()', () => {
          expect(
            productManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            categoryIds: ['c'],
            categoryIdsToAdd: ['added-c'],
            categoryIdsToRemove: ['removed-c'],
            description: 'description',
            handle: 'custom',
            height: 1,
            hsCode: '620520',
            id: ENTITY_FIXTURE.id,
            imageUrls: ['https://a.example'],
            length: 2,
            material: 'Linen',
            midCode: 'ES1',
            options: [
              { kind: 'existing', optionId: 'o', valueIds: ['v'] },
              { kind: 'exclusive', title: 'Engraving', values: ['Initials'] },
            ],
            originCountry: 'ES',
            shippingProfileId: 'shippingProfileId',
            status: ProductStatus.rejected,
            storeId: ENTITY_FIXTURE.storeId,
            subtitle: 'subtitle',
            tagIds: ['t'],
            tagIdsToAdd: ['added-t'],
            tagIdsToRemove: ['removed-t'],
            thumbnail: 'thumbnail',
            title: 'New',
            typeId: 'typeId',
            weight: 3,
            width: 0,
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ product: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productGrpcService.update({
              request: {
                categoryIds: { values: ['c'] },
                categoryIdsToAdd: ['added-c'],
                categoryIdsToRemove: ['removed-c'],
                description: { value: 'description' },
                handle: 'custom',
                height: { value: 1 },
                hsCode: { value: '620520' },
                id: ENTITY_FIXTURE.id,
                imageUrls: { values: ['https://a.example'] },
                length: { value: 2 },
                material: { value: 'Linen' },
                midCode: { value: 'ES1' },
                options: {
                  values: [
                    {
                      selection: {
                        $case: 'existing',
                        existing: { optionId: 'o', valueIds: ['v'] },
                      },
                    },
                    {
                      selection: {
                        $case: 'exclusive',
                        exclusive: { title: 'Engraving', values: ['Initials'] },
                      },
                    },
                  ],
                },
                originCountry: { value: 'ES' },
                shippingProfileId: { value: 'shippingProfileId' },
                status: ProductStatusMessage.PRODUCT_STATUS_REJECTED,
                storeId: ENTITY_FIXTURE.storeId,
                subtitle: { value: 'subtitle' },
                tagIds: { values: ['t'] },
                tagIdsToAdd: ['added-t'],
                tagIdsToRemove: ['removed-t'],
                thumbnail: { value: 'thumbnail' },
                title: 'New',
                typeId: { value: 'typeId' },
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
          productManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productGrpcService.update({
            request: {
              categoryIdsToAdd: [],
              categoryIdsToRemove: [],
              description: {},
              height: {},
              hsCode: {},
              id: ENTITY_FIXTURE.id,
              length: {},
              material: {},
              midCode: {},
              originCountry: {},
              shippingProfileId: {},
              storeId: ENTITY_FIXTURE.storeId,
              subtitle: {},
              tagIdsToAdd: [],
              tagIdsToRemove: [],
              thumbnail: {},
              typeId: {},
              weight: {},
              width: {},
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productManagementInputPort.update()', () => {
          expect(
            productManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            categoryIdsToAdd: [],
            categoryIdsToRemove: [],
            description: null,
            height: null,
            hsCode: null,
            id: ENTITY_FIXTURE.id,
            length: null,
            material: null,
            midCode: null,
            originCountry: null,
            shippingProfileId: null,
            storeId: ENTITY_FIXTURE.storeId,
            subtitle: null,
            tagIdsToAdd: [],
            tagIdsToRemove: [],
            thumbnail: null,
            typeId: null,
            weight: null,
            width: null,
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ product: MESSAGE_FIXTURE });
        });
      });
    });
  });
});
