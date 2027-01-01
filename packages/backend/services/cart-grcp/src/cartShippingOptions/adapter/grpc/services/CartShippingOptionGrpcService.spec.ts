import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type CartShippingOptionInputPort } from '@pimiento/backend-cart-application';

import { CartShippingOptionGrpcService } from './CartShippingOptionGrpcService.js';

describe(CartShippingOptionGrpcService, () => {
  let cartShippingOptionInputPortMock: Mocked<CartShippingOptionInputPort>;
  let cartShippingOptionGrpcService: CartShippingOptionGrpcService;

  beforeAll(() => {
    cartShippingOptionInputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<CartShippingOptionInputPort>
    > as Mocked<CartShippingOptionInputPort>;
    cartShippingOptionGrpcService = new CartShippingOptionGrpcService(
      cartShippingOptionInputPortMock,
    );
  });

  describe('.findMany', () => {
    describe('having an empty query', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartShippingOptionInputPortMock.findMany.mockResolvedValueOnce([
            {
              amount: { decimals: 2, value: 495n },
              currencyCode: 'eur',
              id: 'option',
              name: 'Standard',
              shippingProfileId: 'profile',
            },
          ]);
          result = await cartShippingOptionGrpcService.findMany({
            request: {},
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the shipping options', () => {
          expect(
            cartShippingOptionInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { cartId: '', ids: undefined, userId: '' },
            pagination: undefined,
          });
        });

        it('should return them', () => {
          expect(result).toStrictEqual({
            cartShippingOptions: [
              {
                amount: { currencyCode: 'eur', decimals: 2, value: 495n },
                id: 'option',
                name: 'Standard',
                shippingProfileId: 'profile',
              },
            ],
          });
        });
      });
    });

    describe('having every filter and a pagination', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartShippingOptionInputPortMock.findMany.mockResolvedValueOnce([
            {
              amount: { decimals: 2, value: 495n },
              currencyCode: 'eur',
              id: 'option',
              name: 'Standard',
              shippingProfileId: 'profile',
            },
          ]);
          result = await cartShippingOptionGrpcService.findMany({
            request: {
              filters: { cartId: 'cart', ids: ['option'], userId: 'user' },
              pagination: { page: 2 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the shipping options', () => {
          expect(
            cartShippingOptionInputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: { cartId: 'cart', ids: ['option'], userId: 'user' },
            pagination: { page: 2, pageSize: 10 },
          });
        });

        it('should return them', () => {
          expect(result).toStrictEqual({
            cartShippingOptions: [
              {
                amount: { currencyCode: 'eur', decimals: 2, value: 495n },
                id: 'option',
                name: 'Standard',
                shippingProfileId: 'profile',
              },
            ],
          });
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a shipping option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartShippingOptionInputPortMock.findOne.mockResolvedValueOnce({
            amount: { decimals: 2, value: 495n },
            currencyCode: 'eur',
            id: 'option',
            name: 'Standard',
            shippingProfileId: 'profile',
          });
          result = await cartShippingOptionGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return it', () => {
          expect(result).toStrictEqual({
            cartShippingOption: {
              amount: { currencyCode: 'eur', decimals: 2, value: 495n },
              id: 'option',
              name: 'Standard',
              shippingProfileId: 'profile',
            },
          });
        });
      });
    });

    describe('having no shipping option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartShippingOptionInputPortMock.findOne.mockResolvedValueOnce(null);
          result = await cartShippingOptionGrpcService.findOne({ request: {} });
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
});
