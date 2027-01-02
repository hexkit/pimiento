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
import { CartAmountChangedError } from '../models/CartAmountChangedError.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CartNotCompletableError } from '../models/CartNotCompletableError.js';
import { CompleteCartCommand } from '../models/CompleteCartCommand.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { type OpenCartFinder } from '../services/OpenCartFinder.js';
import { type TaxedCartResolver } from '../services/TaxedCartResolver.js';
import { CompleteCartCommandHandler } from './CompleteCartCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(CompleteCartCommandHandler, () => {
  let taxedCartResolverMock: Mocked<TaxedCartResolver>;
  let openCartFinderMock: Mocked<OpenCartFinder>;
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let completeCartCommandHandler: CompleteCartCommandHandler;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    taxedCartResolverMock = {
      resolveMany: vitest.fn(),
      resolveOne: vitest.fn(),
    } as Partial<Mocked<TaxedCartResolver>> as Mocked<TaxedCartResolver>;
    openCartFinderMock = { findOrThrow: vitest.fn() } as Partial<
      Mocked<OpenCartFinder>
    > as Mocked<OpenCartFinder>;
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
    completeCartCommandHandler = new CompleteCartCommandHandler(
      taxedCartResolverMock,
      openCartFinderMock,
      cartPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having the amount of the cart', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          taxedCartResolverMock.resolveOne.mockResolvedValueOnce(
            ResolvedCartFixtures.withTaxes,
          );
          await completeCartCommandHandler.handle(
            new CompleteCartCommand({
              expectedAmount: {
                currencyCode: 'eur',
                decimals: 2,
                value: 2595n,
              },
              id: CartFixtures.any.id,
              userId: CartFixtures.any.userId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the cart', () => {
          expect(
            taxedCartResolverMock.resolveOne,
          ).toHaveBeenCalledExactlyOnceWith(CartFixtures.any, DEADLINE_FIXTURE);
        });

        it('should complete the cart', () => {
          expect(
            cartPersistenceOutputPortMock.complete,
          ).toHaveBeenCalledExactlyOnceWith(
            ResolvedCartFixtures.withTaxes,
            new Date('2026-12-31T10:00:00.000Z'),
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having the same amount with other decimals', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          taxedCartResolverMock.resolveOne.mockResolvedValueOnce(
            ResolvedCartFixtures.withTaxes,
          );
          await completeCartCommandHandler.handle(
            new CompleteCartCommand({
              expectedAmount: {
                currencyCode: 'eur',
                decimals: 3,
                value: 25950n,
              },
              id: CartFixtures.any.id,
              userId: CartFixtures.any.userId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should complete the cart', () => {
          expect(cartPersistenceOutputPortMock.complete).toHaveBeenCalledTimes(
            1,
          );
        });
      });
    });

    describe('having another amount', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          taxedCartResolverMock.resolveOne.mockResolvedValueOnce(
            ResolvedCartFixtures.withTaxes,
          );
          try {
            await completeCartCommandHandler.handle(
              new CompleteCartCommand({
                expectedAmount: {
                  currencyCode: 'eur',
                  decimals: 2,
                  value: 2594n,
                },
                id: CartFixtures.any.id,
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

        it('should throw a CartAmountChangedError', () => {
          expect(CartAmountChangedError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.complete).not.toHaveBeenCalled();
        });
      });
    });

    describe('having another currency', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          taxedCartResolverMock.resolveOne.mockResolvedValueOnce(
            ResolvedCartFixtures.withTaxes,
          );
          try {
            await completeCartCommandHandler.handle(
              new CompleteCartCommand({
                expectedAmount: {
                  currencyCode: 'usd',
                  decimals: 2,
                  value: 2595n,
                },
                id: CartFixtures.any.id,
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

        it('should throw a CartAmountChangedError', () => {
          expect(CartAmountChangedError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.complete).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a cart with an issue and another amount', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          taxedCartResolverMock.resolveOne.mockResolvedValueOnce(
            ResolvedCartFixtures.withoutItems,
          );
          try {
            await completeCartCommandHandler.handle(
              new CompleteCartCommand({
                expectedAmount: {
                  currencyCode: 'eur',
                  decimals: 2,
                  value: 2595n,
                },
                id: CartFixtures.any.id,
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

        it('should throw a CartNotCompletableError', () => {
          expect(CartNotCompletableError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.complete).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an amount with invalid decimals', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await completeCartCommandHandler.handle(
              new CompleteCartCommand({
                expectedAmount: {
                  currencyCode: 'eur',
                  decimals: -1,
                  value: 2595n,
                },
                id: CartFixtures.any.id,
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

        it('should not find the cart', () => {
          expect(openCartFinderMock.findOrThrow).not.toHaveBeenCalled();
        });
      });
    });
  });
});
