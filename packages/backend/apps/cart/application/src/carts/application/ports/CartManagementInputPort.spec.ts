import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CommandBus, type QueryBus } from '@inversifyjs/framework-cqrs';

import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { CountryCurrencyFindQuery } from '../../../prices/application/models/CountryCurrencyFindQuery.js';
import { type UuidV4Generator } from '../../../uuid/application/services/UuidV4Generator.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { AddCartItemsCommand } from '../models/AddCartItemsCommand.js';
import { AddCartShippingMethodCommand } from '../models/AddCartShippingMethodCommand.js';
import { CartFindQuery } from '../models/CartFindQuery.js';
import { CompleteCartCommand } from '../models/CompleteCartCommand.js';
import { CreateCartCommand } from '../models/CreateCartCommand.js';
import { DeleteCartItemCommand } from '../models/DeleteCartItemCommand.js';
import { DeleteCartShippingMethodCommand } from '../models/DeleteCartShippingMethodCommand.js';
import { UpdateCartCommand } from '../models/UpdateCartCommand.js';
import { UpdateCartItemCommand } from '../models/UpdateCartItemCommand.js';
import { CartManagementInputPort } from './CartManagementInputPort.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-30T10:00:04.000Z');

describe(CartManagementInputPort, () => {
  let commandBusMock: Mocked<CommandBus>;
  let queryBusMock: Mocked<QueryBus>;
  let uuidV4GeneratorMock: Mocked<UuidV4Generator>;
  let cartManagementInputPort: CartManagementInputPort;

  beforeAll(() => {
    commandBusMock = { send: vitest.fn() };
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    uuidV4GeneratorMock = { generate: vitest.fn() };
    cartManagementInputPort = new CartManagementInputPort(
      commandBusMock,
      queryBusMock,
      uuidV4GeneratorMock,
    );
  });

  describe('.addItems', () => {
    describe('having an item', () => {
      describe('when called', () => {
        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce('new-id');
          await cartManagementInputPort.addItems({
            cartId: CartFixtures.any.id,
            expectedCountryCode: 'ES',
            items: [{ productVariantId: 'variant', quantity: 2 }],
            userId: CartFixtures.any.userId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AddCartItemsCommand({
              cartId: CartFixtures.any.id,
              expectedCountryCode: 'ES',
              items: [
                { id: 'new-id', productVariantId: 'variant', quantity: 2 },
              ],
              userId: CartFixtures.any.userId,
            }),
          );
        });
      });
    });
  });

  describe('.addShippingMethod', () => {
    describe('having a shipping option', () => {
      describe('when called', () => {
        beforeAll(async () => {
          uuidV4GeneratorMock.generate.mockReturnValueOnce('new-id');
          await cartManagementInputPort.addShippingMethod({
            cartId: CartFixtures.any.id,
            shippingOptionId: 'option',
            userId: CartFixtures.any.userId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new AddCartShippingMethodCommand({
              cartId: CartFixtures.any.id,
              id: 'new-id',
              shippingOptionId: 'option',
              userId: CartFixtures.any.userId,
            }),
          );
        });
      });
    });
  });

  describe('.complete', () => {
    describe('having a change', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await cartManagementInputPort.complete({
            expectedAmount: { currencyCode: 'eur', decimals: 2, value: 2595n },
            id: CartFixtures.any.id,
            userId: CartFixtures.any.userId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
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
      });
    });
  });

  describe('.create', () => {
    describe('having upper case identifiers', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          vitest.useFakeTimers({ now: CartFixtures.any.createdAt });
          uuidV4GeneratorMock.generate.mockReturnValueOnce(CartFixtures.any.id);
          queryBusMock.send.mockResolvedValueOnce(PriceFixtures.anyCurrency);
          result = await cartManagementInputPort.create({
            countryCode: 'ES',
            storeId: CartFixtures.any.storeId.toUpperCase(),
            userId: CartFixtures.any.userId.toUpperCase(),
          });
        });

        afterAll(() => {
          vitest.useRealTimers();
          vitest.clearAllMocks();
        });

        it('should only ask for the currency', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CountryCurrencyFindQuery({
              deadline: DEADLINE_FIXTURE,
              filters: {
                countryCode: 'ES',
                storeId: CartFixtures.any.storeId,
              },
            }),
          );
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CreateCartCommand({
              countryCode: 'ES',
              createdAt: CartFixtures.any.createdAt,
              currency: PriceFixtures.anyCurrency,
              deadline: DEADLINE_FIXTURE,
              id: CartFixtures.any.id,
              storeId: CartFixtures.any.storeId,
              userId: CartFixtures.any.userId,
            }),
          );
        });

        it('should return the new cart', () => {
          expect(result).toStrictEqual(ResolvedCartFixtures.new);
        });
      });
    });

    describe('having a price service that fails', () => {
      describe('when called', () => {
        const errorFixture: Error = new Error('unavailable');
        let thrown: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockRejectedValueOnce(errorFixture);
          try {
            await cartManagementInputPort.create({
              countryCode: 'ES',
              storeId: CartFixtures.any.storeId,
              userId: CartFixtures.any.userId,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the error', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not send the command', () => {
          expect(commandBusMock.send).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.deleteItem', () => {
    describe('having a change', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await cartManagementInputPort.deleteItem({
            cartId: CartFixtures.any.id,
            id: 'item',
            userId: CartFixtures.any.userId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteCartItemCommand({
              cartId: CartFixtures.any.id,
              id: 'item',
              userId: CartFixtures.any.userId,
            }),
          );
        });
      });
    });
  });

  describe('.deleteShippingMethod', () => {
    describe('having a change', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await cartManagementInputPort.deleteShippingMethod({
            cartId: CartFixtures.any.id,
            id: 'method',
            userId: CartFixtures.any.userId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new DeleteCartShippingMethodCommand({
              cartId: CartFixtures.any.id,
              id: 'method',
              userId: CartFixtures.any.userId,
            }),
          );
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having filters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ResolvedCartFixtures.any]);
          result = await cartManagementInputPort.findMany({
            filters: { ids: [CartFixtures.any.id] },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the query', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CartFindQuery({
              filters: { ids: [CartFixtures.any.id] },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        it('should return the carts', () => {
          expect(result).toStrictEqual([ResolvedCartFixtures.any]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([ResolvedCartFixtures.any]);
          result = await cartManagementInputPort.findOne({
            filters: { ids: [CartFixtures.any.id] },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return it', () => {
          expect(result).toStrictEqual(ResolvedCartFixtures.any);
        });
      });
    });

    describe('having no cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);
          result = await cartManagementInputPort.findOne({
            filters: { ids: [CartFixtures.any.id] },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return null', () => {
          expect(result).toBeNull();
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a change', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await cartManagementInputPort.update({
            billingAddress: null,
            countryCode: 'ES',
            id: CartFixtures.any.id,
            shippingAddress: undefined,
            userId: CartFixtures.any.userId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateCartCommand({
              billingAddress: null,
              countryCode: 'ES',
              id: CartFixtures.any.id,
              shippingAddress: undefined,
              userId: CartFixtures.any.userId,
            }),
          );
        });
      });
    });
  });

  describe('.updateItem', () => {
    describe('having a change', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await cartManagementInputPort.updateItem({
            cartId: CartFixtures.any.id,
            id: 'item',
            quantity: 4,
            userId: CartFixtures.any.userId,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the command', () => {
          expect(commandBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new UpdateCartItemCommand({
              cartId: CartFixtures.any.id,
              id: 'item',
              quantity: 4,
              userId: CartFixtures.any.userId,
            }),
          );
        });
      });
    });
  });
});
