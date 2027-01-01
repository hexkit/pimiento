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
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CartItemNotFoundError } from '../models/CartItemNotFoundError.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { UpdateCartItemCommand } from '../models/UpdateCartItemCommand.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { UpdateCartItemCommandHandler } from './UpdateCartItemCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(UpdateCartItemCommandHandler, () => {
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let updateCartItemCommandHandler: UpdateCartItemCommandHandler;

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
    updateCartItemCommandHandler = new UpdateCartItemCommandHandler(
      cartPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having well-formed identifiers', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await updateCartItemCommandHandler.handle(
            new UpdateCartItemCommand({
              cartId: CartFixtures.any.id,
              id: CartFixtures.anyItem.id,
              quantity: 4,
              userId: CartFixtures.any.userId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should store the change', () => {
          expect(
            cartPersistenceOutputPortMock.updateItem,
          ).toHaveBeenCalledExactlyOnceWith(
            new UpdateCartItemCommand({
              cartId: CartFixtures.any.id,
              id: CartFixtures.anyItem.id,
              quantity: 4,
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
            await updateCartItemCommandHandler.handle(
              new UpdateCartItemCommand({
                cartId: 'malformed',
                id: CartFixtures.anyItem.id,
                quantity: 4,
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
            cartPersistenceOutputPortMock.updateItem,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed userId', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateCartItemCommandHandler.handle(
              new UpdateCartItemCommand({
                cartId: CartFixtures.any.id,
                id: CartFixtures.anyItem.id,
                quantity: 4,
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
            cartPersistenceOutputPortMock.updateItem,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateCartItemCommandHandler.handle(
              new UpdateCartItemCommand({
                cartId: CartFixtures.any.id,
                id: 'malformed',
                quantity: 4,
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

        it('should throw a CartItemNotFoundError', () => {
          expect(CartItemNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.updateItem,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a quantity of zero', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateCartItemCommandHandler.handle(
              new UpdateCartItemCommand({
                cartId: CartFixtures.any.id,
                id: CartFixtures.anyItem.id,
                quantity: 0,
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

        it('should throw a CartInvalidError', () => {
          expect(CartInvalidError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.updateItem,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
