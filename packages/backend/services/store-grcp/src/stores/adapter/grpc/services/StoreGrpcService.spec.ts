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
} from '@pimiento/backend-store-application';

import { StoreGrpcService } from './StoreGrpcService.js';

describe(StoreGrpcService, () => {
  let storeFixture: Store;
  let otherStoreFixture: Store;
  let storeManagementInputPortMock: Mocked<
    Pick<
      StoreManagementInputPort,
      'create' | 'delete' | 'findById' | 'findMany' | 'update'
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
      findById: vitest.fn(),
      findMany: vitest.fn(),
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

  describe('.find', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagementInputPortMock.findMany.mockResolvedValueOnce([
          storeFixture,
          otherStoreFixture,
        ]);

        result = await storeGrpcService.find({
          request: { ids: [storeFixture.id, otherStoreFixture.id] },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagementInputPort.findMany()', () => {
        expect(
          storeManagementInputPortMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: { ids: [storeFixture.id, otherStoreFixture.id] },
          pagination: undefined,
        });
      });

      it('should return the stores', () => {
        expect(result).toStrictEqual({
          stores: [storeFixture, otherStoreFixture],
        });
      });
    });
  });

  describe('.search', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagementInputPortMock.findMany.mockResolvedValueOnce([
          storeFixture,
          otherStoreFixture,
        ]);

        result = await storeGrpcService.search({
          request: { nameLike: 'outlet', page: 2, pageSize: 20 },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagementInputPort.findMany()', () => {
        expect(
          storeManagementInputPortMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: { nameLike: 'outlet' },
          pagination: { page: 2, pageSize: 20 },
        });
      });

      it('should return the stores', () => {
        expect(result).toStrictEqual({
          stores: [storeFixture, otherStoreFixture],
        });
      });
    });
  });

  describe('.get', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        storeManagementInputPortMock.findById.mockResolvedValueOnce(
          storeFixture,
        );

        result = await storeGrpcService.get({
          request: { id: storeFixture.id },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call storeManagementInputPort.findById()', () => {
        expect(
          storeManagementInputPortMock.findById,
        ).toHaveBeenCalledExactlyOnceWith(storeFixture.id);
      });

      it('should return the store', () => {
        expect(result).toStrictEqual({ store: storeFixture });
      });
    });

    describe('when called, and storeManagementInputPort.findById() rejects', () => {
      let errorFixture: Error;
      let result: unknown;

      beforeAll(async () => {
        errorFixture = new Error('findById rejected');

        storeManagementInputPortMock.findById.mockRejectedValueOnce(
          errorFixture,
        );

        try {
          await storeGrpcService.get({
            request: { id: storeFixture.id },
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
