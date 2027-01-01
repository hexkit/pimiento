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
import { CartItemNotFoundError } from '../models/CartItemNotFoundError.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { DeleteCartItemCommand } from '../models/DeleteCartItemCommand.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { DeleteCartItemCommandHandler } from './DeleteCartItemCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(DeleteCartItemCommandHandler, () => {
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let deleteCartItemCommandHandler: DeleteCartItemCommandHandler;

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
    deleteCartItemCommandHandler = new DeleteCartItemCommandHandler(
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
          await deleteCartItemCommandHandler.handle(
            new DeleteCartItemCommand({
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
            cartPersistenceOutputPortMock.deleteItem,
          ).toHaveBeenCalledExactlyOnceWith(
            new DeleteCartItemCommand({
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
            await deleteCartItemCommandHandler.handle(
              new DeleteCartItemCommand({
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
            cartPersistenceOutputPortMock.deleteItem,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed userId', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await deleteCartItemCommandHandler.handle(
              new DeleteCartItemCommand({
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
            cartPersistenceOutputPortMock.deleteItem,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await deleteCartItemCommandHandler.handle(
              new DeleteCartItemCommand({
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

        it('should throw a CartItemNotFoundError', () => {
          expect(CartItemNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.deleteItem,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
