import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { CartShippingOptionFixtures } from '../../../cartShippingOptions/application/fixtures/CartShippingOptionFixtures.js';
import { type CartShippingOptionFinder } from '../../../cartShippingOptions/application/services/CartShippingOptionFinder.js';
import { ShippingOptionFixtures } from '../../../fulfillment/application/fixtures/ShippingOptionFixtures.js';
import { type FulfillmentDirectoryOutputPort } from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { type CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { AddCartShippingMethodCommand } from '../models/AddCartShippingMethodCommand.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { ShippingOptionNotAvailableError } from '../models/ShippingOptionNotAvailableError.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { type OpenCartFinder } from '../services/OpenCartFinder.js';
import { AddCartShippingMethodCommandHandler } from './AddCartShippingMethodCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(AddCartShippingMethodCommandHandler, () => {
  let cartShippingOptionFinderMock: Mocked<CartShippingOptionFinder>;
  let countryCurrencyFinderMock: Mocked<CountryCurrencyFinder>;
  let fulfillmentDirectoryOutputPortMock: Mocked<FulfillmentDirectoryOutputPort>;
  let openCartFinderMock: Mocked<OpenCartFinder>;
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let addCartShippingMethodCommandHandler: AddCartShippingMethodCommandHandler;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    cartShippingOptionFinderMock = { find: vitest.fn() } as Partial<
      Mocked<CartShippingOptionFinder>
    > as Mocked<CartShippingOptionFinder>;
    countryCurrencyFinderMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<CountryCurrencyFinder>
    > as Mocked<CountryCurrencyFinder>;
    fulfillmentDirectoryOutputPortMock = {
      findCoveringServiceZoneIds: vitest.fn(),
      findDeliveringShippingOptions: vitest.fn(),
      findShippingOptions: vitest.fn(),
      findStockLocations: vitest.fn(),
    };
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
    addCartShippingMethodCommandHandler =
      new AddCartShippingMethodCommandHandler(
        cartShippingOptionFinderMock,
        countryCurrencyFinderMock,
        fulfillmentDirectoryOutputPortMock,
        openCartFinderMock,
        cartPersistenceOutputPortMock,
      );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having a shipping option the cart can use', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          cartShippingOptionFinderMock.find.mockResolvedValueOnce([
            CartShippingOptionFixtures.any,
          ]);
          await addCartShippingMethodCommandHandler.handle(
            new AddCartShippingMethodCommand({
              cartId: CartFixtures.any.id,
              id: 'method',
              shippingOptionId: ShippingOptionFixtures.any.id.toUpperCase(),
              userId: CartFixtures.any.userId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the shipping option in the store of the cart', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findShippingOptions,
          ).toHaveBeenCalledExactlyOnceWith(
            [ShippingOptionFixtures.any.id],
            [CartFixtures.any.storeId],
            DEADLINE_FIXTURE,
          );
        });

        it('should check that the cart can use it', () => {
          expect(
            cartShippingOptionFinderMock.find,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any,
            PriceFixtures.anyCurrency,
            [ShippingOptionFixtures.any.id],
            DEADLINE_FIXTURE,
          );
        });

        it('should add the shipping method', () => {
          expect(
            cartPersistenceOutputPortMock.addShippingMethod,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any,
            {
              id: 'method',
              name: ShippingOptionFixtures.any.name,
              shippingOptionId: ShippingOptionFixtures.any.id,
              shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
            },
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having a shipping option the cart cannot use', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          cartShippingOptionFinderMock.find.mockResolvedValueOnce([]);
          try {
            await addCartShippingMethodCommandHandler.handle(
              new AddCartShippingMethodCommand({
                cartId: CartFixtures.any.id,
                id: 'method',
                shippingOptionId: ShippingOptionFixtures.any.id.toUpperCase(),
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

        it('should throw a ShippingOptionNotAvailableError', () => {
          expect(ShippingOptionNotAvailableError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.addShippingMethod,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a shipping option the store does not have', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [],
          );
          try {
            await addCartShippingMethodCommandHandler.handle(
              new AddCartShippingMethodCommand({
                cartId: CartFixtures.any.id,
                id: 'method',
                shippingOptionId: ShippingOptionFixtures.any.id.toUpperCase(),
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

        it('should throw a ShippingOptionNotFoundError', () => {
          expect(ShippingOptionNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.addShippingMethod,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed shipping option id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          try {
            await addCartShippingMethodCommandHandler.handle(
              new AddCartShippingMethodCommand({
                cartId: CartFixtures.any.id,
                id: 'method',
                shippingOptionId: 'malformed',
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

        it('should throw a ShippingOptionNotFoundError', () => {
          expect(ShippingOptionNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.addShippingMethod,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a country that is no longer served', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(null);
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          try {
            await addCartShippingMethodCommandHandler.handle(
              new AddCartShippingMethodCommand({
                cartId: CartFixtures.any.id,
                id: 'method',
                shippingOptionId: ShippingOptionFixtures.any.id.toUpperCase(),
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

        it('should throw a CountryNotServedError', () => {
          expect(CountryNotServedError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(
            cartPersistenceOutputPortMock.addShippingMethod,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
