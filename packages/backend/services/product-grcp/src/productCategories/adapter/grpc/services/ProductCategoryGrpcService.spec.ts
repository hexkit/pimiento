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
  type ProductCategoryWithAncestors,
  type ProductCategoryFindQuery,
  type ProductCategoryManagementInputPort,
} from '@pimiento/backend-product-application';
import {
  type ProductCategory as ProductCategoryMessage,
  type ProductCategoryFindQuery as ProductCategoryFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { ProductCategoryGrpcService } from './ProductCategoryGrpcService.js';

const ENTITY_FIXTURE: ProductCategoryWithAncestors = {
  ancestors: [{ id: 'root', name: 'Clothing' }],
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  description: '',
  effectiveTaxClass: {
    productCategoryId: '10000000-0000-4000-8000-000000000001',
    taxClassId: 'taxClassId',
  },
  handle: 'shirts',
  id: '10000000-0000-4000-8000-000000000001',
  isActive: true,
  isInternal: false,
  mpath: 'root',
  name: 'Shirts',
  parentCategoryId: null,
  rank: 1,
  storeId: '10000000-0000-4000-8000-000000000002',
  taxClassId: 'taxClassId',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
};
const MESSAGE_FIXTURE: ProductCategoryMessage = {
  ancestors: [{ id: 'root', name: 'Clothing' }],
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  description: '',
  effectiveTaxClass: {
    productCategoryId: '10000000-0000-4000-8000-000000000001',
    taxClassId: 'taxClassId',
  },
  handle: 'shirts',
  id: '10000000-0000-4000-8000-000000000001',
  isActive: true,
  isInternal: false,
  mpath: 'root',
  name: 'Shirts',
  parentCategoryId: undefined,
  rank: 1,
  storeId: '10000000-0000-4000-8000-000000000002',
  taxClassId: 'taxClassId',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
};

describe(ProductCategoryGrpcService, () => {
  let productCategoryManagementInputPortMock: Mocked<
    Pick<
      ProductCategoryManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let productCategoryGrpcService: ProductCategoryGrpcService;

  beforeAll(() => {
    productCategoryManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productCategoryGrpcService = new ProductCategoryGrpcService(
      productCategoryManagementInputPortMock as Partial<
        Mocked<ProductCategoryManagementInputPort>
      > as Mocked<ProductCategoryManagementInputPort>,
    );
  });

  describe('.createMany', () => {
    describe('having product categories', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryManagementInputPortMock.createMany.mockResolvedValueOnce(
            [ENTITY_FIXTURE],
          );

          result = await productCategoryGrpcService.createMany({
            request: {
              productCategories: [
                {
                  description: 'To wear',
                  handle: 'shirts',
                  isActive: true,
                  isInternal: false,
                  name: 'Shirts',
                  parentCategoryId: 'parent',
                  rank: 1,
                  taxClassId: 'taxClassId',
                },
              ],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryManagementInputPort.createMany()', () => {
          expect(
            productCategoryManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            {
              description: 'To wear',
              handle: 'shirts',
              isActive: true,
              isInternal: false,
              name: 'Shirts',
              parentCategoryId: 'parent',
              rank: 1,
              storeId: ENTITY_FIXTURE.storeId,
              taxClassId: 'taxClassId',
            },
          ]);
        });

        it('should return the product categories', () => {
          expect(result).toStrictEqual({
            productCategories: [MESSAGE_FIXTURE],
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productCategoryManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productCategoryGrpcService.createMany({
              request: {
                productCategories: [
                  {
                    description: 'To wear',
                    handle: 'shirts',
                    isActive: true,
                    isInternal: false,
                    name: 'Shirts',
                    parentCategoryId: 'parent',
                    rank: 1,
                    taxClassId: 'taxClassId',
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
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await productCategoryGrpcService.deleteMany({
            request: {
              ids: [ENTITY_FIXTURE.id],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryManagementInputPort.deleteMany()', () => {
          expect(
            productCategoryManagementInputPortMock.deleteMany,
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
          productCategoryManagementInputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productCategoryGrpcService.deleteMany({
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
    describe.each<
      [string, ProductCategoryFindQueryMessage, ProductCategoryFindQuery]
    >([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        {
          filters: {
            ids: [],
            parentCategoryIds: [],
            productIds: [],
            storeIds: [],
          },
          pagination: {},
        },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: ['a'],
            name: 'shi',
            nameLike: 'shi',
            parentCategoryIds: ['c'],
            productIds: ['p'],
            storeIds: ['a'],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: ['a'],
            name: 'shi',
            nameLike: 'shi',
            parentCategoryIds: ['c'],
            productIds: ['p'],
            storeIds: ['a'],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ProductCategoryFindQueryMessage,
        expectedQuery: ProductCategoryFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productCategoryManagementInputPortMock.findMany.mockResolvedValueOnce(
              [ENTITY_FIXTURE],
            );

            result = await productCategoryGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productCategoryManagementInputPort.findMany()', () => {
            expect(
              productCategoryManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the product categories', () => {
            expect(result).toStrictEqual({
              productCategories: [MESSAGE_FIXTURE],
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
          productCategoryManagementInputPortMock.findOne.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productCategoryGrpcService.findOne({
            request: {
              filters: {
                ids: [ENTITY_FIXTURE.id],
                parentCategoryIds: [],
                productIds: [],
                storeIds: [],
              },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryManagementInputPort.findOne()', () => {
          expect(
            productCategoryManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [ENTITY_FIXTURE.id] },
            pagination: undefined,
          });
        });

        it('should return the match', () => {
          expect(result).toStrictEqual({ productCategory: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await productCategoryGrpcService.findOne({ request: {} });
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
          productCategoryManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productCategoryGrpcService.update({
            request: {
              description: 'To wear',
              handle: 'shirts',
              id: ENTITY_FIXTURE.id,
              isActive: true,
              isInternal: false,
              name: 'Shirts',
              parentCategoryId: { value: 'parent' },
              rank: 1,
              storeId: ENTITY_FIXTURE.storeId,
              taxClassId: { value: 'taxClassId' },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryManagementInputPort.update()', () => {
          expect(
            productCategoryManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            description: 'To wear',
            handle: 'shirts',
            id: ENTITY_FIXTURE.id,
            isActive: true,
            isInternal: false,
            name: 'Shirts',
            parentCategoryId: 'parent',
            rank: 1,
            storeId: ENTITY_FIXTURE.storeId,
            taxClassId: 'taxClassId',
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productCategory: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productCategoryManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productCategoryGrpcService.update({
              request: {
                description: 'To wear',
                handle: 'shirts',
                id: ENTITY_FIXTURE.id,
                isActive: true,
                isInternal: false,
                name: 'Shirts',
                parentCategoryId: { value: 'parent' },
                rank: 1,
                storeId: ENTITY_FIXTURE.storeId,
                taxClassId: { value: 'taxClassId' },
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

    describe('having a cleared parent', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productCategoryGrpcService.update({
            request: {
              id: ENTITY_FIXTURE.id,
              parentCategoryId: {},
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryManagementInputPort.update()', () => {
          expect(
            productCategoryManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: ENTITY_FIXTURE.id,
            parentCategoryId: null,
            storeId: ENTITY_FIXTURE.storeId,
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productCategory: MESSAGE_FIXTURE });
        });
      });
    });

    describe('having a cleared tax class', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productCategoryManagementInputPortMock.update.mockResolvedValueOnce({
            ...ENTITY_FIXTURE,
            effectiveTaxClass: null,
            taxClassId: null,
          });

          result = await productCategoryGrpcService.update({
            request: {
              id: ENTITY_FIXTURE.id,
              storeId: ENTITY_FIXTURE.storeId,
              taxClassId: {},
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productCategoryManagementInputPort.update()', () => {
          expect(
            productCategoryManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: ENTITY_FIXTURE.id,
            storeId: ENTITY_FIXTURE.storeId,
            taxClassId: null,
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({
            productCategory: {
              ...MESSAGE_FIXTURE,
              effectiveTaxClass: undefined,
              taxClassId: undefined,
            },
          });
        });
      });
    });
  });
});
