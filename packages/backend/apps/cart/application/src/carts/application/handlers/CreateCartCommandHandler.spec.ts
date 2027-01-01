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
import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { type UserReferenceResolver } from '../../../userDirectory/application/services/UserReferenceResolver.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { CreateCartCommand } from '../models/CreateCartCommand.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { CreateCartCommandHandler } from './CreateCartCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

function buildCommand(
  properties: Partial<CreateCartCommand> = {},
): CreateCartCommand {
  return new CreateCartCommand({
    countryCode: 'ES',
    createdAt: CartFixtures.any.createdAt,
    currency: PriceFixtures.anyCurrency,
    deadline: DEADLINE_FIXTURE,
    id: CartFixtures.any.id,
    storeId: CartFixtures.any.storeId,
    userId: CartFixtures.any.userId,
    ...properties,
  });
}

describe(CreateCartCommandHandler, () => {
  let storeReferenceResolverMock: Mocked<StoreReferenceResolver>;
  let userReferenceResolverMock: Mocked<UserReferenceResolver>;
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let createCartCommandHandler: CreateCartCommandHandler;

  beforeAll(() => {
    storeReferenceResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<StoreReferenceResolver>
    > as Mocked<StoreReferenceResolver>;
    userReferenceResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<UserReferenceResolver>
    > as Mocked<UserReferenceResolver>;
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
    createCartCommandHandler = new CreateCartCommandHandler(
      storeReferenceResolverMock,
      userReferenceResolverMock,
      cartPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a country the store serves', () => {
      describe('when called', () => {
        beforeAll(async () => {
          const command: CreateCartCommand = buildCommand();
          storeReferenceResolverMock.resolve.mockResolvedValueOnce([command]);
          userReferenceResolverMock.resolve.mockResolvedValueOnce([command]);
          await createCartCommandHandler.handle(command);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reference the store', () => {
          expect(
            storeReferenceResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith([buildCommand()], DEADLINE_FIXTURE);
        });

        it('should reference the user', () => {
          expect(
            userReferenceResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith([buildCommand()], DEADLINE_FIXTURE);
        });

        it('should create the cart', () => {
          expect(
            cartPersistenceOutputPortMock.create,
          ).toHaveBeenCalledExactlyOnceWith(buildCommand());
        });
      });
    });

    describe('having a country the store does not serve', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          const command: CreateCartCommand = buildCommand({ currency: null });
          storeReferenceResolverMock.resolve.mockResolvedValueOnce([command]);
          userReferenceResolverMock.resolve.mockResolvedValueOnce([command]);
          try {
            await createCartCommandHandler.handle(command);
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
          expect(cartPersistenceOutputPortMock.create).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an unknown country', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createCartCommandHandler.handle(
              buildCommand({ countryCode: 'XX' }),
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

        it('should not reference the store', () => {
          expect(storeReferenceResolverMock.resolve).not.toHaveBeenCalled();
        });
      });
    });
  });
});
