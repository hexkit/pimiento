import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { AddShippingProfileEntityRefsCommand } from '../models/AddShippingProfileEntityRefsCommand.js';
import { type ShippingProfileEntityRefPersistenceOutputPort } from '../ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import { AddShippingProfileEntityRefsCommandHandler } from './AddShippingProfileEntityRefsCommandHandler.js';

const SHIPPING_PROFILE_ID_FIXTURE: string =
  '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';

describe(AddShippingProfileEntityRefsCommandHandler, () => {
  let addShippingProfileEntityRefsCommandHandler: AddShippingProfileEntityRefsCommandHandler;
  let shippingProfileEntityRefPersistenceOutputPortMock: Mocked<ShippingProfileEntityRefPersistenceOutputPort>;

  beforeAll(() => {
    shippingProfileEntityRefPersistenceOutputPortMock = {
      add: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      remove: vitest.fn(),
    };

    addShippingProfileEntityRefsCommandHandler =
      new AddShippingProfileEntityRefsCommandHandler(
        shippingProfileEntityRefPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await addShippingProfileEntityRefsCommandHandler.handle(
            new AddShippingProfileEntityRefsCommand(['not-a-uuid']),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not call shippingProfileEntityRefPersistenceOutputPort.add()', () => {
          expect(
            shippingProfileEntityRefPersistenceOutputPortMock.add,
          ).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having an id in uppercase and a malformed id', () => {
      describe('when called, and shippingProfileEntityRefPersistenceOutputPort.add() resolves', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfileEntityRefPersistenceOutputPortMock.add.mockResolvedValueOnce(
            [SHIPPING_PROFILE_ID_FIXTURE],
          );

          result = await addShippingProfileEntityRefsCommandHandler.handle(
            new AddShippingProfileEntityRefsCommand([
              SHIPPING_PROFILE_ID_FIXTURE.toUpperCase(),
              'not-a-uuid',
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfileEntityRefPersistenceOutputPort.add() with the lowercase id', () => {
          expect(
            shippingProfileEntityRefPersistenceOutputPortMock.add,
          ).toHaveBeenCalledExactlyOnceWith([SHIPPING_PROFILE_ID_FIXTURE]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and shippingProfileEntityRefPersistenceOutputPort.add() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('database unavailable');

          shippingProfileEntityRefPersistenceOutputPortMock.add.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await addShippingProfileEntityRefsCommandHandler.handle(
              new AddShippingProfileEntityRefsCommand([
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
