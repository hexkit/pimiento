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
  type Store,
  type StoreManagementInputPort,
  type StoreFindQuery,
} from '@pimiento/backend-store-application';
import { type StoreFindQuery as StoreFindQueryMessage } from '@pimiento/backend-store-store-grpc';

import { StoreGrpcService } from './StoreGrpcService.js';

describe(StoreGrpcService, () => {
  let storeFixture: Store;
  let otherStoreFixture: Store;
  let storeManagementInputPortMock: Mocked<
    Pick<
      StoreManagementInputPort,
      'create' | 'delete' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let storeGrpcService: StoreGrpcService;

  beforeAll(() => {
    storeFixture = {
      id: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      name: 'Acme Outlet North',
    };
    otherStoreFixture = {
      id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      name: 'Pimientos Ñandú 東京',
    };
    storeManagementInputPortMock = {
      create: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    storeGrpcService = new StoreGrpcService(
      storeManagementInputPortMock as unknown as StoreManagementInputPort,
    );
  });

  describe('.create', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagementInputPortMock.create.mockResolvedValueOnce(storeFixture);

        result = await storeGrpcService.create({
          request: { name: storeFixture.name },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagementInputPort.create()', () => {
        expect(
          storeManagementInputPortMock.create,
        ).toHaveBeenCalledExactlyOnceWith({ name: storeFixture.name });
      });

      it('should return the store', () => {
        expect(result).toStrictEqual({ store: storeFixture });
      });
    });

    describe('when called, and storeManagementInputPort.create() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('create rejected');

        storeManagementInputPortMock.create.mockRejectedValueOnce(errorFixture);

        try {
          await storeGrpcService.create({
            request: { name: storeFixture.name },
          });
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw the rejection', () => {
        expect(result).toBe(errorFixture);
      });
    });
  });

  describe('.delete', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagementInputPortMock.delete.mockResolvedValueOnce(undefined);

        result = await storeGrpcService.delete({
          request: { id: storeFixture.id },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagementInputPort.delete()', () => {
        expect(
          storeManagementInputPortMock.delete,
        ).toHaveBeenCalledExactlyOnceWith(storeFixture.id);
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('.findMany', () => {
    describe.each<[string, StoreFindQueryMessage, StoreFindQuery]>([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
            nameLike: 'outlet',
          },
          pagination: { page: 2, pageSize: 20 },
        },
        {
          filters: {
            ids: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
            nameLike: 'outlet',
          },
          pagination: { page: 2, pageSize: 20 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: StoreFindQueryMessage,
        expectedQuery: StoreFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            storeManagementInputPortMock.findMany.mockResolvedValueOnce([
              storeFixture,
              otherStoreFixture,
            ]);

            result = await storeGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call storeManagementInputPort.findMany()', () => {
            expect(
              storeManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the stores', () => {
            expect(result).toStrictEqual({
              stores: [storeFixture, otherStoreFixture],
            });
          });
        });
      },
    );

    describe('having a query, and storeManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          storeManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await storeGrpcService.findMany({ request: {} });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the rejection', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a query of a store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          storeManagementInputPortMock.findOne.mockResolvedValueOnce(
            storeFixture,
          );

          result = await storeGrpcService.findOne({
            request: {
              filters: {
                ids: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
                nameLike: 'outlet',
              },
              pagination: { page: 2, pageSize: 20 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeManagementInputPort.findOne()', () => {
          expect(
            storeManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: ['2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b'],
              nameLike: 'outlet',
            },
            pagination: { page: 2, pageSize: 20 },
          });
        });

        it('should return the store', () => {
          expect(result).toStrictEqual({ store: storeFixture });
        });
      });
    });

    describe('having a query of no store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          storeManagementInputPortMock.findOne.mockResolvedValueOnce(null);

          result = await storeGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no store', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagementInputPortMock.update.mockResolvedValueOnce(storeFixture);

        result = await storeGrpcService.update({
          request: { id: storeFixture.id, name: storeFixture.name },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagementInputPort.update()', () => {
        expect(
          storeManagementInputPortMock.update,
        ).toHaveBeenCalledExactlyOnceWith({
          id: storeFixture.id,
          name: storeFixture.name,
        });
      });

      it('should return the store', () => {
        expect(result).toStrictEqual({ store: storeFixture });
      });
    });
  });
});
