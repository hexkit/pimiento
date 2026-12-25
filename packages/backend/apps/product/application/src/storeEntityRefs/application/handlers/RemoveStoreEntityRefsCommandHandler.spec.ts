import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ProductRemovalService } from '../../../products/application/services/ProductRemovalService.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';
import { type StoreEntityRefPersistenceOutputPort } from '../ports/StoreEntityRefPersistenceOutputPort.js';
import { RemoveStoreEntityRefsCommandHandler } from './RemoveStoreEntityRefsCommandHandler.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(RemoveStoreEntityRefsCommandHandler, () => {
  let removeStoreEntityRefsCommandHandler: RemoveStoreEntityRefsCommandHandler;
  let storeEntityRefPersistenceOutputPortMock: Mocked<StoreEntityRefPersistenceOutputPort>;
  let productRemovalServiceMock: Mocked<ProductRemovalService>;

  beforeAll(() => {
    storeEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    productRemovalServiceMock = {
      removeMany: vitest.fn(),
    } as Partial<
      Mocked<ProductRemovalService>
    > as Mocked<ProductRemovalService>;

    removeStoreEntityRefsCommandHandler =
      new RemoveStoreEntityRefsCommandHandler(
        storeEntityRefPersistenceOutputPortMock,
        productRemovalServiceMock,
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

        it('should not remove any product', () => {
          expect(productRemovalServiceMock.removeMany).not.toHaveBeenCalled();
        });

        it('should not call storeEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and storeEntityRefPersistenceOutputPort.remove() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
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

        it('should remove the products before', () => {
          expect(
            productRemovalServiceMock.removeMany,
          ).toHaveBeenCalledExactlyOnceWith({ storeIds: [STORE_ID_FIXTURE] });
          expect(productRemovalServiceMock.removeMany).toHaveBeenCalledBefore(
            storeEntityRefPersistenceOutputPortMock.remove,
          );
        });

        it('should call storeEntityRefPersistenceOutputPort.remove() with the lowercase id', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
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

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having products that cannot be removed', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          productRemovalServiceMock.removeMany.mockRejectedValueOnce(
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

        it('should not call storeEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
