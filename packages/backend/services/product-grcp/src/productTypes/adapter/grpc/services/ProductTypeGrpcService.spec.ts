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
  type ProductType,
  type ProductTypeFindQuery,
  type ProductTypeManagementInputPort,
} from '@pimiento/backend-product-application';
import {
  type ProductType as ProductTypeMessage,
  type ProductTypeFindQuery as ProductTypeFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { ProductTypeGrpcService } from './ProductTypeGrpcService.js';

const ENTITY_FIXTURE: ProductType = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '10000000-0000-4000-8000-000000000001',
  storeId: '10000000-0000-4000-8000-000000000002',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  value: 'Summer',
};
const MESSAGE_FIXTURE: ProductTypeMessage = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '10000000-0000-4000-8000-000000000001',
  storeId: '10000000-0000-4000-8000-000000000002',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  value: 'Summer',
};

describe(ProductTypeGrpcService, () => {
  let productTypeManagementInputPortMock: Mocked<
    Pick<
      ProductTypeManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let productTypeGrpcService: ProductTypeGrpcService;

  beforeAll(() => {
    productTypeManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productTypeGrpcService = new ProductTypeGrpcService(
      productTypeManagementInputPortMock as Partial<
        Mocked<ProductTypeManagementInputPort>
      > as Mocked<ProductTypeManagementInputPort>,
    );
  });

  describe('.createMany', () => {
    describe('having product types', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTypeManagementInputPortMock.createMany.mockResolvedValueOnce([
            ENTITY_FIXTURE,
          ]);

          result = await productTypeGrpcService.createMany({
            request: {
              productTypes: [{ value: 'Summer' }],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypeManagementInputPort.createMany()', () => {
          expect(
            productTypeManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            { storeId: ENTITY_FIXTURE.storeId, value: 'Summer' },
          ]);
        });

        it('should return the product types', () => {
          expect(result).toStrictEqual({ productTypes: [MESSAGE_FIXTURE] });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productTypeManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productTypeGrpcService.createMany({
              request: {
                productTypes: [{ value: 'Summer' }],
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
          result = await productTypeGrpcService.deleteMany({
            request: {
              ids: [ENTITY_FIXTURE.id],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypeManagementInputPort.deleteMany()', () => {
          expect(
            productTypeManagementInputPortMock.deleteMany,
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
          productTypeManagementInputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productTypeGrpcService.deleteMany({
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
    describe.each<[string, ProductTypeFindQueryMessage, ProductTypeFindQuery]>([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], storeIds: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: { ids: ['a'], storeIds: ['a'], valueLike: 'summ' },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: { ids: ['a'], storeIds: ['a'], valueLike: 'summ' },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ProductTypeFindQueryMessage,
        expectedQuery: ProductTypeFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productTypeManagementInputPortMock.findMany.mockResolvedValueOnce([
              ENTITY_FIXTURE,
            ]);

            result = await productTypeGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productTypeManagementInputPort.findMany()', () => {
            expect(
              productTypeManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the product types', () => {
            expect(result).toStrictEqual({ productTypes: [MESSAGE_FIXTURE] });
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
          productTypeManagementInputPortMock.findOne.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productTypeGrpcService.findOne({
            request: { filters: { ids: [ENTITY_FIXTURE.id], storeIds: [] } },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypeManagementInputPort.findOne()', () => {
          expect(
            productTypeManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [ENTITY_FIXTURE.id] },
            pagination: undefined,
          });
        });

        it('should return the match', () => {
          expect(result).toStrictEqual({ productType: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productTypeManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await productTypeGrpcService.findOne({ request: {} });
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
    describe('having a value', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTypeManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productTypeGrpcService.update({
            request: {
              id: ENTITY_FIXTURE.id,
              storeId: ENTITY_FIXTURE.storeId,
              value: 'Sale',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTypeManagementInputPort.update()', () => {
          expect(
            productTypeManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: ENTITY_FIXTURE.id,
            storeId: ENTITY_FIXTURE.storeId,
            value: 'Sale',
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productType: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productTypeManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productTypeGrpcService.update({
              request: {
                id: ENTITY_FIXTURE.id,
                storeId: ENTITY_FIXTURE.storeId,
                value: 'Sale',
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
});
