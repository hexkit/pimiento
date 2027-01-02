import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  CartInvalidError,
  type CartManagementInputPort,
} from '@pimiento/backend-cart-application';

import { buildCartMessage } from '../calculations/buildCartMessage.js';
import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { CartGrpcService } from './CartGrpcService.js';

describe(CartGrpcService, () => {
  let cartManagementInputPortMock: Mocked<CartManagementInputPort>;
  let cartGrpcService: CartGrpcService;

  beforeAll(() => {
    cartManagementInputPortMock = {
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
    } as Partial<
      Mocked<CartManagementInputPort>
    > as Mocked<CartManagementInputPort>;
    cartGrpcService = new CartGrpcService(cartManagementInputPortMock);
  });

  describe('.addItems', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartGrpcService.addItems({
            request: {
              cartId: 'cart',
              expectedCountryCode: 'ES',
              items: [{ productVariantId: 'variant', quantity: 2 }],
              userId: 'user',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.addItems,
          ).toHaveBeenCalledExactlyOnceWith({
            cartId: 'cart',
            expectedCountryCode: 'ES',
            items: [{ productVariantId: 'variant', quantity: 2 }],
            userId: 'user',
          });
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.addShippingMethod', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartGrpcService.addShippingMethod({
            request: {
              cartId: 'cart',
              shippingOptionId: 'option',
              userId: 'user',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.addShippingMethod,
          ).toHaveBeenCalledExactlyOnceWith({
            cartId: 'cart',
            shippingOptionId: 'option',
            userId: 'user',
          });
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.complete', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartGrpcService.complete({
            request: {
              expectedAmount: {
                currencyCode: 'eur',
                decimals: 2,
                value: 2595n,
              },
              id: 'cart',
              userId: 'user',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.complete,
          ).toHaveBeenCalledExactlyOnceWith({
            expectedAmount: { currencyCode: 'eur', decimals: 2, value: 2595n },
            id: 'cart',
            userId: 'user',
          });
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });

    describe('having no expected amount', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await cartGrpcService.complete({
              request: { id: 'cart', userId: 'user' },
            });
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

        it('should not call the input port', () => {
          expect(cartManagementInputPortMock.complete).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('.create', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartManagementInputPortMock.create.mockResolvedValueOnce(
            ResolvedCartFixtures.any,
          );
          result = await cartGrpcService.create({
            request: { countryCode: 'ES', storeId: 'store', userId: 'user' },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.create,
          ).toHaveBeenCalledExactlyOnceWith({
            countryCode: 'ES',
            storeId: 'store',
            userId: 'user',
          });
        });

        it('should return the cart', () => {
          expect(result).toStrictEqual({
            cart: buildCartMessage(ResolvedCartFixtures.any),
          });
        });
      });
    });
  });

  describe('.deleteItem', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartGrpcService.deleteItem({
            request: { cartId: 'cart', id: 'item', userId: 'user' },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.deleteItem,
          ).toHaveBeenCalledExactlyOnceWith({
            cartId: 'cart',
            id: 'item',
            userId: 'user',
          });
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.deleteShippingMethod', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartGrpcService.deleteShippingMethod({
            request: { cartId: 'cart', id: 'method', userId: 'user' },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.deleteShippingMethod,
          ).toHaveBeenCalledExactlyOnceWith({
            cartId: 'cart',
            id: 'method',
            userId: 'user',
          });
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.findMany', () => {
    describe('having an empty query', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartManagementInputPortMock.findMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
          ]);
          result = await cartGrpcService.findMany({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the carts', () => {
          expect(
            cartManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              isCompleted: undefined,
              storeIds: undefined,
              userIds: undefined,
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return them', () => {
          expect(result).toStrictEqual({
            carts: [buildCartMessage(ResolvedCartFixtures.any)],
          });
        });
      });
    });

    describe('having empty filters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartManagementInputPortMock.findMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
          ]);
          result = await cartGrpcService.findMany({
            request: { filters: { ids: [], storeIds: [], userIds: [] } },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the carts', () => {
          expect(
            cartManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: undefined,
              isCompleted: undefined,
              storeIds: undefined,
              userIds: undefined,
            },
            pagination: { page: 1, pageSize: 10 },
          });
        });

        it('should return them', () => {
          expect(result).toStrictEqual({
            carts: [buildCartMessage(ResolvedCartFixtures.any)],
          });
        });
      });
    });

    describe('having every filter and a pagination', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartManagementInputPortMock.findMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
          ]);
          result = await cartGrpcService.findMany({
            request: {
              filters: {
                ids: ['cart'],
                isCompleted: false,
                storeIds: ['store'],
                userIds: ['user'],
              },
              pagination: { page: 2, pageSize: 5 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the carts', () => {
          expect(
            cartManagementInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: ['cart'],
              isCompleted: false,
              storeIds: ['store'],
              userIds: ['user'],
            },
            pagination: { page: 2, pageSize: 5 },
          });
        });

        it('should return them', () => {
          expect(result).toStrictEqual({
            carts: [buildCartMessage(ResolvedCartFixtures.any)],
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartManagementInputPortMock.findOne.mockResolvedValueOnce(
            ResolvedCartFixtures.any,
          );
          result = await cartGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return it', () => {
          expect(result).toStrictEqual({
            cart: buildCartMessage(ResolvedCartFixtures.any),
          });
        });
      });
    });

    describe('having no cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartManagementInputPortMock.findOne.mockResolvedValueOnce(null);
          result = await cartGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartGrpcService.update({
            request: {
              billingAddress: {},
              countryCode: 'ES',
              id: 'cart',
              shippingAddress: {
                value: {
                  address1: 'Calle Mayor 1',
                  address2: '3B',
                  city: 'Madrid',
                  company: 'Pimiento',
                  countryCode: 'ES',
                  firstName: 'Mina',
                  lastName: 'Prieto',
                  phone: '+34 600 000 000',
                  postalCode: '28013',
                  provinceCode: 'M',
                },
              },
              userId: 'user',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            billingAddress: null,
            countryCode: 'ES',
            id: 'cart',
            shippingAddress: ResolvedCartFixtures.anyAddress,
            userId: 'user',
          });
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.updateItem', () => {
    describe('having a request', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartGrpcService.updateItem({
            request: {
              cartId: 'cart',
              id: 'item',
              quantity: 4,
              userId: 'user',
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call the input port', () => {
          expect(
            cartManagementInputPortMock.updateItem,
          ).toHaveBeenCalledExactlyOnceWith({
            cartId: 'cart',
            id: 'item',
            quantity: 4,
            userId: 'user',
          });
        });

        it('should return an empty message', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });
});
