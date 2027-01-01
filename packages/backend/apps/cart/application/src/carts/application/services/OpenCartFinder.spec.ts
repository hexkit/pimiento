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
import { CartAlreadyCompletedError } from '../models/CartAlreadyCompletedError.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { OpenCartFinder } from './OpenCartFinder.js';

describe(OpenCartFinder, () => {
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let openCartFinder: OpenCartFinder;

  beforeAll(() => {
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
    openCartFinder = new OpenCartFinder(cartPersistenceOutputPortMock);
  });

  describe('.findOrThrow', () => {
    describe('having an open cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            CartFixtures.any,
          );
          result = await openCartFinder.findOrThrow(CartFixtures.any);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the cart of the user', () => {
          expect(
            cartPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: [CartFixtures.any.id],
              userIds: [CartFixtures.any.userId],
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return it', () => {
          expect(result).toStrictEqual(CartFixtures.any);
        });
      });
    });

    describe('having a completed cart', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            CartFixtures.withCompletedAt,
          );
          try {
            await openCartFinder.findOrThrow(CartFixtures.any);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartAlreadyCompletedError', () => {
          expect(CartAlreadyCompletedError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having no cart', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          try {
            await openCartFinder.findOrThrow(CartFixtures.any);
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
      });
    });

    describe('having a malformed cart id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await openCartFinder.findOrThrow({
              id: 'id',
              userId: CartFixtures.any.userId,
            });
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

        it('should not find the cart', () => {
          expect(cartPersistenceOutputPortMock.findOne).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed user id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await openCartFinder.findOrThrow({
              id: CartFixtures.any.id,
              userId: 'id',
            });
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
      });
    });
  });
});
