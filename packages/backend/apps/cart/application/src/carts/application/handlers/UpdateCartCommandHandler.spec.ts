import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { type CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { CartAddressFixtures } from '../fixtures/CartAddressFixtures.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { CartCountryMismatchError } from '../models/CartCountryMismatchError.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { UpdateCartCommand } from '../models/UpdateCartCommand.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { type OpenCartFinder } from '../services/OpenCartFinder.js';
import { UpdateCartCommandHandler } from './UpdateCartCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

function buildCommand(changes: Partial<UpdateCartCommand>): UpdateCartCommand {
  return new UpdateCartCommand({
    billingAddress: undefined,
    countryCode: undefined,
    id: CartFixtures.any.id,
    shippingAddress: undefined,
    userId: CartFixtures.any.userId,
    ...changes,
  });
}

describe(UpdateCartCommandHandler, () => {
  let countryCurrencyFinderMock: Mocked<CountryCurrencyFinder>;
  let openCartFinderMock: Mocked<OpenCartFinder>;
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let updateCartCommandHandler: UpdateCartCommandHandler;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    countryCurrencyFinderMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<CountryCurrencyFinder>
    > as Mocked<CountryCurrencyFinder>;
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
    updateCartCommandHandler = new UpdateCartCommandHandler(
      countryCurrencyFinderMock,
      openCartFinderMock,
      cartPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having addresses in the country of the cart', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          await updateCartCommandHandler.handle(
            buildCommand({
              billingAddress: null,
              shippingAddress: CartAddressFixtures.any,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not look for the currency', () => {
          expect(countryCurrencyFinderMock.findOne).not.toHaveBeenCalled();
        });

        it('should update the cart', () => {
          expect(
            cartPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any,
            buildCommand({
              billingAddress: null,
              shippingAddress: CartAddressFixtures.any,
            }),
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having a billing address in another country', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          await updateCartCommandHandler.handle(
            buildCommand({
              billingAddress: {
                ...CartAddressFixtures.withCountryWithoutProvinces,
              },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update the cart', () => {
          expect(
            cartPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any,
            buildCommand({
              billingAddress: {
                ...CartAddressFixtures.withCountryWithoutProvinces,
              },
            }),
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having another country and a shipping address in it', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          await updateCartCommandHandler.handle(
            buildCommand({
              countryCode: 'GI',
              shippingAddress: {
                ...CartAddressFixtures.withCountryWithoutProvinces,
              },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should look for the currency of the new country', () => {
          expect(
            countryCurrencyFinderMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith(
            { countryCode: 'GI', storeId: CartFixtures.any.storeId },
            DEADLINE_FIXTURE,
          );
        });

        it('should update the cart', () => {
          expect(
            cartPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any,
            buildCommand({
              countryCode: 'GI',
              shippingAddress: {
                ...CartAddressFixtures.withCountryWithoutProvinces,
              },
            }),
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having another country and no shipping address', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(null);
          try {
            await updateCartCommandHandler.handle(
              buildCommand({
                countryCode: 'GI',
                shippingAddress: null,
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
          expect(cartPersistenceOutputPortMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having another country than the one of the shipping address of the cart', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          try {
            await updateCartCommandHandler.handle(
              buildCommand({
                countryCode: 'GI',
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartCountryMismatchError', () => {
          expect(CartCountryMismatchError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a shipping address in another country', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          try {
            await updateCartCommandHandler.handle(
              buildCommand({
                shippingAddress: {
                  ...CartAddressFixtures.withCountryWithoutProvinces,
                },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a CartCountryMismatchError', () => {
          expect(CartCountryMismatchError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an unknown country', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateCartCommandHandler.handle(
              buildCommand({
                countryCode: 'XX',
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
          expect(cartPersistenceOutputPortMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an invalid shipping address', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateCartCommandHandler.handle(
              buildCommand({
                shippingAddress: { ...CartAddressFixtures.any, city: '' },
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
          expect(cartPersistenceOutputPortMock.update).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an invalid billing address', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await updateCartCommandHandler.handle(
              buildCommand({
                billingAddress: { ...CartAddressFixtures.any, city: '' },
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
          expect(cartPersistenceOutputPortMock.update).not.toHaveBeenCalled();
        });
      });
    });
  });
});
