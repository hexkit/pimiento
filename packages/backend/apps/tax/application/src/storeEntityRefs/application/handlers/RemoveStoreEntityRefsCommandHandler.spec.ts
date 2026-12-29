import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { TaxClassFixtures } from '../../../taxClasses/application/fixtures/TaxClassFixtures.js';
import { TaxClassFindQuery } from '../../../taxClasses/application/models/TaxClassFindQuery.js';
import { type TaxClassEventOutputPort } from '../../../taxClasses/application/ports/TaxClassEventOutputPort.js';
import { type TaxClassPersistenceOutputPort } from '../../../taxClasses/application/ports/TaxClassPersistenceOutputPort.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';
import { type StoreEntityRefPersistenceOutputPort } from '../ports/StoreEntityRefPersistenceOutputPort.js';
import { RemoveStoreEntityRefsCommandHandler } from './RemoveStoreEntityRefsCommandHandler.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(RemoveStoreEntityRefsCommandHandler, () => {
  let removeStoreEntityRefsCommandHandler: RemoveStoreEntityRefsCommandHandler;
  let storeEntityRefPersistenceOutputPortMock: Mocked<StoreEntityRefPersistenceOutputPort>;
  let taxClassEventOutputPortMock: Mocked<TaxClassEventOutputPort>;
  let taxClassPersistenceOutputPortMock: Mocked<TaxClassPersistenceOutputPort>;

  beforeAll(() => {
    storeEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    taxClassEventOutputPortMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
    };

    taxClassPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    removeStoreEntityRefsCommandHandler =
      new RemoveStoreEntityRefsCommandHandler(
        storeEntityRefPersistenceOutputPortMock,
        taxClassPersistenceOutputPortMock,
        taxClassEventOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await removeStoreEntityRefsCommandHandler.handle(
            new RemoveStoreEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call storeEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should not call taxClassPersistenceOutputPort.findMany()', () => {
          expect(
            taxClassPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call taxClassEventOutputPort.publishDeleted()', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id, and tax classes of the store', () => {
      describe('when called, and storeEntityRefPersistenceOutputPort.remove() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          taxClassPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxClassFixtures.any,
            TaxClassFixtures.another,
          ]);
          storeEntityRefPersistenceOutputPortMock.remove.mockResolvedValueOnce(
            undefined,
          );

          result = await removeStoreEntityRefsCommandHandler.handle(
            new RemoveStoreEntityRefsCommand([
              STORE_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeEntityRefPersistenceOutputPort.remove() with the lowercase id', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should read the tax classes of the store before the removal', () => {
          expect(
            taxClassPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxClassFindQuery({
              filters: { storeIds: [STORE_ID_FIXTURE] },
            }),
          );
          expect(
            taxClassPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledBefore(
            storeEntityRefPersistenceOutputPortMock.remove,
          );
        });

        it('should publish the deleted tax classes after the removal', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledExactlyOnceWith([
            TaxClassFixtures.any.id,
            TaxClassFixtures.another.id,
          ]);
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledAfter(
            storeEntityRefPersistenceOutputPortMock.remove,
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and storeEntityRefPersistenceOutputPort.remove() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          taxClassPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxClassFixtures.any,
          ]);
          storeEntityRefPersistenceOutputPortMock.remove.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await removeStoreEntityRefsCommandHandler.handle(
              new RemoveStoreEntityRefsCommand([STORE_ID_FIXTURE]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call taxClassEventOutputPort.publishDeleted()', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having a store without tax classes', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxClassPersistenceOutputPortMock.findMany.mockResolvedValueOnce([]);

          result = await removeStoreEntityRefsCommandHandler.handle(
            new RemoveStoreEntityRefsCommand([STORE_ID_FIXTURE]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call storeEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should not call taxClassEventOutputPort.publishDeleted()', () => {
          expect(
            taxClassEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });
  });
});
