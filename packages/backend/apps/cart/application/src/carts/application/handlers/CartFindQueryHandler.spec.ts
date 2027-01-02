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
import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { CartFindQuery } from '../models/CartFindQuery.js';
import { CartFindQueryInvalidError } from '../models/CartFindQueryInvalidError.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { type TaxedCartResolver } from '../services/TaxedCartResolver.js';
import { CartFindQueryHandler } from './CartFindQueryHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(CartFindQueryHandler, () => {
  let taxedCartResolverMock: Mocked<TaxedCartResolver>;
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let cartFindQueryHandler: CartFindQueryHandler;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    taxedCartResolverMock = {
      resolveMany: vitest.fn(),
      resolveOne: vitest.fn(),
    } as Partial<Mocked<TaxedCartResolver>> as Mocked<TaxedCartResolver>;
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
    cartFindQueryHandler = new CartFindQueryHandler(
      taxedCartResolverMock,
      cartPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having filters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            CartFixtures.any,
          ]);
          taxedCartResolverMock.resolveMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
          ]);
          result = await cartFindQueryHandler.handle(
            new CartFindQuery({
              filters: {
                ids: [CartFixtures.any.id, 'malformed'],
                isCompleted: false,
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the carts with the well-formed identifiers', () => {
          expect(
            cartPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CartFindQuery({
              filters: {
                ids: [CartFixtures.any.id],
                isCompleted: false,
                storeIds: undefined,
                userIds: undefined,
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        it('should resolve them', () => {
          expect(
            taxedCartResolverMock.resolveMany,
          ).toHaveBeenCalledExactlyOnceWith(
            [CartFixtures.any],
            DEADLINE_FIXTURE,
          );
        });

        it('should return the resolved carts', () => {
          expect(result).toStrictEqual([ResolvedCartFixtures.any]);
        });
      });
    });

    describe('having a page that is too large', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await cartFindQueryHandler.handle(
              new CartFindQuery({
                filters: {},
                pagination: { page: 1, pageSize: 11 },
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

    describe('having only malformed ids', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartFindQueryHandler.handle(
            new CartFindQuery({
              filters: { ids: ['malformed'] },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find carts', () => {
          expect(cartPersistenceOutputPortMock.findMany).not.toHaveBeenCalled();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having only malformed storeIds', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartFindQueryHandler.handle(
            new CartFindQuery({
              filters: { storeIds: ['malformed'] },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find carts', () => {
          expect(cartPersistenceOutputPortMock.findMany).not.toHaveBeenCalled();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having only malformed userIds', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartFindQueryHandler.handle(
            new CartFindQuery({
              filters: { userIds: ['malformed'] },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not find carts', () => {
          expect(cartPersistenceOutputPortMock.findMany).not.toHaveBeenCalled();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });
});
