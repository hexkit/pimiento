import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { ShippingProfileFixtures } from '../../../shippingProfiles/application/fixtures/ShippingProfileFixtures.js';
import { ShippingProfileFindQuery } from '../../../shippingProfiles/application/models/ShippingProfileFindQuery.js';
import { type ShippingProfileEventOutputPort } from '../../../shippingProfiles/application/ports/ShippingProfileEventOutputPort.js';
import { type ShippingProfilePersistenceOutputPort } from '../../../shippingProfiles/application/ports/ShippingProfilePersistenceOutputPort.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';
import { type StoreEntityRefPersistenceOutputPort } from '../ports/StoreEntityRefPersistenceOutputPort.js';
import { RemoveStoreEntityRefsCommandHandler } from './RemoveStoreEntityRefsCommandHandler.js';

const STORE_ID_FIXTURE: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(RemoveStoreEntityRefsCommandHandler, () => {
  let removeStoreEntityRefsCommandHandler: RemoveStoreEntityRefsCommandHandler;
  let storeEntityRefPersistenceOutputPortMock: Mocked<StoreEntityRefPersistenceOutputPort>;
  let shippingOptionRemovalServiceMock: Mocked<ShippingOptionRemovalService>;
  let shippingProfileEventOutputPortMock: Mocked<ShippingProfileEventOutputPort>;
  let shippingProfilePersistenceOutputPortMock: Mocked<ShippingProfilePersistenceOutputPort>;

  beforeAll(() => {
    storeEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    shippingOptionRemovalServiceMock = {
      removeMany: vitest.fn(),
    } as Partial<
      Mocked<ShippingOptionRemovalService>
    > as Mocked<ShippingOptionRemovalService>;

    shippingProfileEventOutputPortMock = {
      publishCreated: vitest.fn(),
      publishDeleted: vitest.fn(),
    };

    shippingProfilePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    removeStoreEntityRefsCommandHandler =
      new RemoveStoreEntityRefsCommandHandler(
        storeEntityRefPersistenceOutputPortMock,
        shippingOptionRemovalServiceMock,
        shippingProfilePersistenceOutputPortMock,
        shippingProfileEventOutputPortMock,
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

        it('should not remove any shipping option', () => {
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call storeEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should not call shippingProfilePersistenceOutputPort.findMany()', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id, and shipping profiles of the store', () => {
      describe('when called, and storeEntityRefPersistenceOutputPort.remove() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [
              ShippingProfileFixtures.any,
              ShippingProfileFixtures.withNameFragile,
            ],
          );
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

        it('should remove the shipping options before', () => {
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).toHaveBeenCalledExactlyOnceWith({ storeIds: [STORE_ID_FIXTURE] });
          expect(
            shippingOptionRemovalServiceMock.removeMany,
          ).toHaveBeenCalledBefore(
            storeEntityRefPersistenceOutputPortMock.remove,
          );
        });

        it('should call storeEntityRefPersistenceOutputPort.remove() with the lowercase id', () => {
          expect(
            storeEntityRefPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([STORE_ID_FIXTURE]);
        });

        it('should read the shipping profiles of the store before the removal', () => {
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ShippingProfileFindQuery({
              filters: { storeIds: [STORE_ID_FIXTURE] },
            }),
          );
          expect(
            shippingProfilePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledBefore(
            storeEntityRefPersistenceOutputPortMock.remove,
          );
        });

        it('should publish the deleted shipping profiles after the removal', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).toHaveBeenCalledExactlyOnceWith([
            ShippingProfileFixtures.any.id,
            ShippingProfileFixtures.withNameFragile.id,
          ]);
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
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

          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingProfileFixtures.any],
          );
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

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having a store without shipping profiles', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );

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

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having shipping options that cannot be removed', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          shippingProfilePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [ShippingProfileFixtures.any],
          );
          shippingOptionRemovalServiceMock.removeMany.mockRejectedValueOnce(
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

        it('should not call shippingProfileEventOutputPort.publishDeleted()', () => {
          expect(
            shippingProfileEventOutputPortMock.publishDeleted,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
