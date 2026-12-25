import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { RemoveShippingProfileEntityRefsCommand } from '../models/RemoveShippingProfileEntityRefsCommand.js';
import { type ShippingProfileEntityRefPersistenceOutputPort } from '../ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import { RemoveShippingProfileEntityRefsCommandHandler } from './RemoveShippingProfileEntityRefsCommandHandler.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(RemoveShippingProfileEntityRefsCommandHandler, () => {
  let removeShippingProfileEntityRefsCommandHandler: RemoveShippingProfileEntityRefsCommandHandler;
  let shippingProfileEntityRefPersistenceOutputPortMock: Mocked<ShippingProfileEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    shippingProfileEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    removeShippingProfileEntityRefsCommandHandler =
      new RemoveShippingProfileEntityRefsCommandHandler(
        shippingProfileEntityRefPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await removeShippingProfileEntityRefsCommandHandler.handle(
            new RemoveShippingProfileEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfileEntityRefPersistenceOutputPort.remove()', () => {
          expect(
            shippingProfileEntityRefPersistenceOutputPortMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and shippingProfileEntityRefPersistenceOutputPort.remove() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfileEntityRefPersistenceOutputPortMock.remove.mockResolvedValueOnce(
            undefined,
          );

          result = await removeShippingProfileEntityRefsCommandHandler.handle(
            new RemoveShippingProfileEntityRefsCommand([
              SHIPPING_PROFILE_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfileEntityRefPersistenceOutputPort.remove() with the lowercase id', () => {
          expect(
            shippingProfileEntityRefPersistenceOutputPortMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([SHIPPING_PROFILE_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and shippingProfileEntityRefPersistenceOutputPort.remove() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          shippingProfileEntityRefPersistenceOutputPortMock.remove.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await removeShippingProfileEntityRefsCommandHandler.handle(
              new RemoveShippingProfileEntityRefsCommand([
                SHIPPING_PROFILE_ID_FIXTURE,
              ]),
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
  });
});
