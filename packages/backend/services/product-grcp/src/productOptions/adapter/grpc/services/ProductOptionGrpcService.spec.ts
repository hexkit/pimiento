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
  type ProductOption,
  type ProductOptionFindQuery,
  type ProductOptionManagementInputPort,
} from '@pimiento/backend-product-application';
import {
  type ProductOption as ProductOptionMessage,
  type ProductOptionFindQuery as ProductOptionFindQueryMessage,
} from '@pimiento/backend-product-grpc';

import { ProductOptionGrpcService } from './ProductOptionGrpcService.js';

const ENTITY_FIXTURE: ProductOption = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '10000000-0000-4000-8000-000000000001',
  isExclusive: false,
  storeId: '10000000-0000-4000-8000-000000000002',
  title: 'Size',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  values: [{ id: '10000000-0000-4000-8000-000000000003', rank: 0, value: 'S' }],
};
const MESSAGE_FIXTURE: ProductOptionMessage = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '10000000-0000-4000-8000-000000000001',
  isExclusive: false,
  storeId: '10000000-0000-4000-8000-000000000002',
  title: 'Size',
  updatedAt: new Date('2026-12-21T00:00:00.000Z'),
  values: [{ id: '10000000-0000-4000-8000-000000000003', rank: 0, value: 'S' }],
};

describe(ProductOptionGrpcService, () => {
  let productOptionManagementInputPortMock: Mocked<
    Pick<
      ProductOptionManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let productOptionGrpcService: ProductOptionGrpcService;

  beforeAll(() => {
    productOptionManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    productOptionGrpcService = new ProductOptionGrpcService(
      productOptionManagementInputPortMock as Partial<
        Mocked<ProductOptionManagementInputPort>
      > as Mocked<ProductOptionManagementInputPort>,
    );
  });

  describe('.createMany', () => {
    describe('having product options', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionManagementInputPortMock.createMany.mockResolvedValueOnce(
            [ENTITY_FIXTURE],
          );

          result = await productOptionGrpcService.createMany({
            request: {
              productOptions: [{ title: 'Size', values: ['S'] }],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionManagementInputPort.createMany()', () => {
          expect(
            productOptionManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            { storeId: ENTITY_FIXTURE.storeId, title: 'Size', values: ['S'] },
          ]);
        });

        it('should return the product options', () => {
          expect(result).toStrictEqual({ productOptions: [MESSAGE_FIXTURE] });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productOptionManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productOptionGrpcService.createMany({
              request: {
                productOptions: [{ title: 'Size', values: ['S'] }],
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
          result = await productOptionGrpcService.deleteMany({
            request: {
              ids: [ENTITY_FIXTURE.id],
              storeId: ENTITY_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionManagementInputPort.deleteMany()', () => {
          expect(
            productOptionManagementInputPortMock.deleteMany,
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
          productOptionManagementInputPortMock.deleteMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productOptionGrpcService.deleteMany({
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
      [string, ProductOptionFindQueryMessage, ProductOptionFindQuery]
    >([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], storeIds: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: ['a'],
            isExclusive: false,
            storeIds: ['a'],
            titleLike: 'size',
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: ['a'],
            isExclusive: false,
            storeIds: ['a'],
            titleLike: 'size',
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ProductOptionFindQueryMessage,
        expectedQuery: ProductOptionFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            productOptionManagementInputPortMock.findMany.mockResolvedValueOnce(
              [ENTITY_FIXTURE],
            );

            result = await productOptionGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call productOptionManagementInputPort.findMany()', () => {
            expect(
              productOptionManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the product options', () => {
            expect(result).toStrictEqual({ productOptions: [MESSAGE_FIXTURE] });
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
          productOptionManagementInputPortMock.findOne.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productOptionGrpcService.findOne({
            request: { filters: { ids: [ENTITY_FIXTURE.id], storeIds: [] } },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionManagementInputPort.findOne()', () => {
          expect(
            productOptionManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { ids: [ENTITY_FIXTURE.id] },
            pagination: undefined,
          });
        });

        it('should return the match', () => {
          expect(result).toStrictEqual({ productOption: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and there is no match', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await productOptionGrpcService.findOne({ request: {} });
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
    describe('having a title and values', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productOptionGrpcService.update({
            request: {
              id: ENTITY_FIXTURE.id,
              storeId: ENTITY_FIXTURE.storeId,
              title: 'Sizes',
              values: { values: [{ id: 'a', value: 'S' }, { value: 'M' }] },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionManagementInputPort.update()', () => {
          expect(
            productOptionManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: ENTITY_FIXTURE.id,
            storeId: ENTITY_FIXTURE.storeId,
            title: 'Sizes',
            values: [
              { id: 'a', value: 'S' },
              { id: undefined, value: 'M' },
            ],
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productOption: MESSAGE_FIXTURE });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;

        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');
          productOptionManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await productOptionGrpcService.update({
              request: {
                id: ENTITY_FIXTURE.id,
                storeId: ENTITY_FIXTURE.storeId,
                title: 'Sizes',
                values: { values: [{ id: 'a', value: 'S' }, { value: 'M' }] },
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

    describe('having no changes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          productOptionManagementInputPortMock.update.mockResolvedValueOnce(
            ENTITY_FIXTURE,
          );

          result = await productOptionGrpcService.update({
            request: { id: ENTITY_FIXTURE.id, storeId: ENTITY_FIXTURE.storeId },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call productOptionManagementInputPort.update()', () => {
          expect(
            productOptionManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: ENTITY_FIXTURE.id,
            storeId: ENTITY_FIXTURE.storeId,
            title: undefined,
            values: undefined,
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual({ productOption: MESSAGE_FIXTURE });
        });
      });
    });
  });
});
