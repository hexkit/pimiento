import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { CartFixtures } from '../../../carts/application/fixtures/CartFixtures.js';
import { CartFindQueryInvalidError } from '../../../carts/application/models/CartFindQueryInvalidError.js';
import { type CartPersistenceOutputPort } from '../../../carts/application/ports/CartPersistenceOutputPort.js';
import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { type CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { CartShippingOptionFixtures } from '../fixtures/CartShippingOptionFixtures.js';
import { CartShippingOptionFindQuery } from '../models/CartShippingOptionFindQuery.js';
import { type CartShippingOptionFinder } from '../services/CartShippingOptionFinder.js';
import { CartShippingOptionFindQueryHandler } from './CartShippingOptionFindQueryHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(CartShippingOptionFindQueryHandler, () => {
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let cartShippingOptionFinderMock: Mocked<CartShippingOptionFinder>;
  let countryCurrencyFinderMock: Mocked<CountryCurrencyFinder>;
  let cartShippingOptionFindQueryHandler: CartShippingOptionFindQueryHandler;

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
    cartShippingOptionFinderMock = { find: vitest.fn() } as Partial<
      Mocked<CartShippingOptionFinder>
    > as Mocked<CartShippingOptionFinder>;
    countryCurrencyFinderMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<CountryCurrencyFinder>
    > as Mocked<CountryCurrencyFinder>;
    cartShippingOptionFindQueryHandler = new CartShippingOptionFindQueryHandler(
      cartPersistenceOutputPortMock,
      cartShippingOptionFinderMock,
      countryCurrencyFinderMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having an open cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          cartShippingOptionFinderMock.find.mockResolvedValueOnce([
            CartShippingOptionFixtures.any,
            { ...CartShippingOptionFixtures.any, id: 'other' },
          ]);
          result = await cartShippingOptionFindQueryHandler.handle(
            new CartShippingOptionFindQuery({
              filters: {
                cartId: CartFixtures.any.id,
                userId: CartFixtures.any.userId,
              },
              pagination: undefined,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the open cart of the user', () => {
          expect(
            cartPersistenceOutputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: [CartFixtures.any.id],
              isCompleted: false,
              userIds: [CartFixtures.any.userId],
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should find its shipping options', () => {
          expect(
            cartShippingOptionFinderMock.find,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any,
            PriceFixtures.anyCurrency,
            undefined,
            DEADLINE_FIXTURE,
          );
        });

        it('should return them', () => {
          expect(result).toStrictEqual([
            CartShippingOptionFixtures.any,
            { ...CartShippingOptionFixtures.any, id: 'other' },
          ]);
        });
      });
    });

    describe('having a page', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          cartShippingOptionFinderMock.find.mockResolvedValueOnce([
            CartShippingOptionFixtures.any,
            { ...CartShippingOptionFixtures.any, id: 'other' },
          ]);
          result = await cartShippingOptionFindQueryHandler.handle(
            new CartShippingOptionFindQuery({
              filters: {
                cartId: CartFixtures.any.id,
                userId: CartFixtures.any.userId,
              },
              pagination: { page: 2, pageSize: 1 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the page', () => {
          expect(result).toStrictEqual([
            { ...CartShippingOptionFixtures.any, id: 'other' },
          ]);
        });
      });
    });

    describe('having a country that is no longer served', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findOne.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(null);
          result = await cartShippingOptionFindQueryHandler.handle(
            new CartShippingOptionFindQuery({
              filters: {
                cartId: CartFixtures.any.id,
                userId: CartFixtures.any.userId,
              },
              pagination: undefined,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having no open cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findOne.mockResolvedValueOnce(null);
          result = await cartShippingOptionFindQueryHandler.handle(
            new CartShippingOptionFindQuery({
              filters: {
                cartId: CartFixtures.any.id,
                userId: CartFixtures.any.userId,
              },
              pagination: undefined,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a malformed cart id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartShippingOptionFindQueryHandler.handle(
            new CartShippingOptionFindQuery({
              filters: { cartId: 'malformed', userId: CartFixtures.any.userId },
              pagination: undefined,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a malformed user id', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartShippingOptionFindQueryHandler.handle(
            new CartShippingOptionFindQuery({
              filters: { cartId: CartFixtures.any.id, userId: 'malformed' },
              pagination: undefined,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartShippingOptionFindQueryHandler.handle(
            new CartShippingOptionFindQuery({
              filters: {
                cartId: CartFixtures.any.id,
                ids: ['malformed'],
                userId: CartFixtures.any.userId,
              },
              pagination: undefined,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find the cart', () => {
          expect(cartPersistenceOutputPortMock.findOne).not.toHaveBeenCalled();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having no cart id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await cartShippingOptionFindQueryHandler.handle(
              new CartShippingOptionFindQuery({
                filters: { cartId: '', userId: CartFixtures.any.userId },
                pagination: undefined,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartFindQueryInvalidError', () => {
          expect(CartFindQueryInvalidError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having no user id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await cartShippingOptionFindQueryHandler.handle(
              new CartShippingOptionFindQuery({
                filters: { cartId: CartFixtures.any.id, userId: '' },
                pagination: undefined,
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartFindQueryInvalidError', () => {
          expect(CartFindQueryInvalidError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having an invalid page', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await cartShippingOptionFindQueryHandler.handle(
              new CartShippingOptionFindQuery({
                filters: {
                  cartId: CartFixtures.any.id,
                  userId: CartFixtures.any.userId,
                },
                pagination: { page: 0, pageSize: 1 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartFindQueryInvalidError', () => {
          expect(CartFindQueryInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
