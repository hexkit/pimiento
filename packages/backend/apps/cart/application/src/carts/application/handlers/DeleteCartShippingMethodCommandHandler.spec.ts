import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { CartShippingMethodNotFoundError } from '../models/CartShippingMethodNotFoundError.js';
import { DeleteCartShippingMethodCommand } from '../models/DeleteCartShippingMethodCommand.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { DeleteCartShippingMethodCommandHandler } from './DeleteCartShippingMethodCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(DeleteCartShippingMethodCommandHandler, () => {
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let deleteCartShippingMethodCommandHandler: DeleteCartShippingMethodCommandHandler;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    cartPersistenceOutputPortMock = {
      addItems: vitest.fn(),
      addShippingMethod: vitest.fn(),
      complete: vitest.fn(),
      create: vitest.fn(),
      deleteItem: vitest.fn(),
      deleteShippingMethod: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
      updateItem: vitest.fn(),
    };
    deleteCartShippingMethodCommandHandler =
      new DeleteCartShippingMethodCommandHandler(cartPersistenceOutputPortMock);
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having well-formed identifiers', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteCartShippingMethodCommandHandler.handle(
            new DeleteCartShippingMethodCommand({
              cartId: CartFixtures.any.id,
              id: CartFixtures.anyItem.id,
              userId: CartFixtures.any.userId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should store the change', () => {
          expect(
            cartPersistenceOutputPortMock.deleteShippingMethod,
          ).toHaveBeenCalledExactlyOnceWith(
            new DeleteCartShippingMethodCommand({
              cartId: CartFixtures.any.id,
              id: CartFixtures.anyItem.id,
              userId: CartFixtures.any.userId,
            }),
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having a malformed cartId', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await deleteCartShippingMethodCommandHandler.handle(
              new DeleteCartShippingMethodCommand({
                cartId: 'malformed',
                id: CartFixtures.anyItem.id,
                userId: CartFixtures.any.userId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartNotFoundError', () => {
          expect(CartNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.deleteShippingMethod,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed userId', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await deleteCartShippingMethodCommandHandler.handle(
              new DeleteCartShippingMethodCommand({
                cartId: CartFixtures.any.id,
                id: CartFixtures.anyItem.id,
                userId: 'malformed',
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartNotFoundError', () => {
          expect(CartNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.deleteShippingMethod,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await deleteCartShippingMethodCommandHandler.handle(
              new DeleteCartShippingMethodCommand({
                cartId: CartFixtures.any.id,
                id: 'malformed',
                userId: CartFixtures.any.userId,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartShippingMethodNotFoundError', () => {
          expect(CartShippingMethodNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.deleteShippingMethod,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
