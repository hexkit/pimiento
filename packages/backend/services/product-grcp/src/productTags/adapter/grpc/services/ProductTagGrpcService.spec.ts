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
  type ProductTag,
  type ProductTagFindQuery,
  type ProductTagManagementInputPort,
} from '@pimiento/backend-product-application';
import {
  type ProductTag as ProductTagMessage,
  type ProductTagFindQuery as ProductTagFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { ProductTagGrpcService } from './ProductTagGrpcService.js';

const ENTITY_FIXTURE: ProductTag = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '10000000-0000-4000-8000-000000000001',
  storeId: '10000000-0000-4000-8000-000000000002',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  value: 'Summer',
};
const MESSAGE_FIXTURE: ProductTagMessage = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '10000000-0000-4000-8000-000000000001',
  storeId: '10000000-0000-4000-8000-000000000002',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  value: 'Summer',
};

describe(ProductTagGrpcService, () => {
  let productTagManagementInputPortMock: Mocked<
    Pick<
      ProductTagManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let productTagGrpcService: ProductTagGrpcService;

  beforeAll(() => {
    productTagManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productTagGrpcService = new ProductTagGrpcService(
      productTagManagementInputPortMock as Partial<
        Mocked<ProductTagManagementInputPort>
      > as Mocked<ProductTagManagementInputPort>,
    );
  });

  describe('.createMany', () => {
    describe('having product tags', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productTagManagementInputPortMock.createMany.mockResolvedValueOnce([
            ENTITY_FIXTURE,
          ]);

          result = await productTagGrpcService.createMany({
            request: {
              productTags: [{ value: 'Summer' }],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTagManagementInputPort.createMany()', () => {
          expect(
            productTagManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            { storeId: ENTITY_FIXTURE.storeId, value: 'Summer' },
          ]);
        });

        it('should return the product tags', () => {
          expect(result).toStrictEqual({ productTags: [MESSAGE_FIXTURE] });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productTagManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productTagGrpcService.createMany({
              request: {
                productTags: [{ value: 'Summer' }],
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
          result = await productTagGrpcService.deleteMany({
            request: {
              ids: [ENTITY_FIXTURE.id],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productTagManagementInputPort.deleteMany()', () => {
          expect(
            productTagManagementInputPortMock.deleteMany,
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
          productTagManagementInputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productTagGrpcService.deleteMany({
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
    describe.each<[string, ProductTagFindQueryMessage, ProductTagFindQuery]>([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], productIds: [], storeIds: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: ['a'],
            productIds: ['p'],
            storeIds: ['a'],
            value: 'summ',
            valueLike: 'summ',
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: ['a'],
            productIds: ['p'],
            storeIds: ['a'],
            value: 'summ',
            valueLike: 'summ',
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ProductTagFindQueryMessage,
        expectedQuery: ProductTagFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productTagManagementInputPortMock.findMany.mockResolvedValueOnce([
              ENTITY_FIXTURE,
            ]);

            result = await productTagGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productTagManagementInputPort.findMany()', () => {
            expect(
              productTagManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the product tags', () => {
            expect(result).toStrictEqual({ productTags: [MESSAGE_FIXTURE] });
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
          productTagManagementInputPortMock.findOne.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productTagGrpcService.findOne({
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

        it('should call productTagManagementInputPort.findOne()', () => {
          expect(
            productTagManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [ENTITY_FIXTURE.id] },
            pagination: undefined,
          });
        });

        it('should return the match', () => {
          expect(result).toStrictEqual({ productTag: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productTagManagementInputPortMock.findOne.mockResolvedValueOnce(null);

          result = await productTagGrpcService.findOne({ request: {} });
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
          productTagManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productTagGrpcService.update({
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

        it('should call productTagManagementInputPort.update()', () => {
          expect(
            productTagManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: ENTITY_FIXTURE.id,
            storeId: ENTITY_FIXTURE.storeId,
            value: 'Sale',
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productTag: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productTagManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productTagGrpcService.update({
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
