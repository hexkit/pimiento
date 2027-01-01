import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { type QueryBus } from '@inversifyjs/framework-cqrs';

import { CartShippingOptionFixtures } from '../fixtures/CartShippingOptionFixtures.js';
import { CartShippingOptionFindQuery } from '../models/CartShippingOptionFindQuery.js';
import { CartShippingOptionInputPort } from './CartShippingOptionInputPort.js';

describe(CartShippingOptionInputPort, () => {
  let queryBusMock: Mocked<QueryBus>;
  let cartShippingOptionInputPort: CartShippingOptionInputPort;

  beforeAll(() => {
    queryBusMock = { send: vitest.fn() as Mocked<QueryBus>['send'] };
    cartShippingOptionInputPort = new CartShippingOptionInputPort(queryBusMock);
  });

  describe('.findMany', () => {
    describe('having filters', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            CartShippingOptionFixtures.any,
          ]);
          result = await cartShippingOptionInputPort.findMany({
            filters: { cartId: 'cart', userId: 'user' },
            pagination: undefined,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should send the query', () => {
          expect(queryBusMock.send).toHaveBeenCalledExactlyOnceWith(
            new CartShippingOptionFindQuery({
              filters: { cartId: 'cart', userId: 'user' },
              pagination: undefined,
            }),
          );
        });

        it('should return the shipping options', () => {
          expect(result).toStrictEqual([CartShippingOptionFixtures.any]);
        });
      });
    });
  });

  describe('.findOne', () => {
    describe('having a shipping option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([
            CartShippingOptionFixtures.any,
          ]);
          result = await cartShippingOptionInputPort.findOne({
            filters: { cartId: 'cart', userId: 'user' },
            pagination: undefined,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return it', () => {
          expect(result).toStrictEqual(CartShippingOptionFixtures.any);
        });
      });
    });

    describe('having no shipping option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          queryBusMock.send.mockResolvedValueOnce([]);
          result = await cartShippingOptionInputPort.findOne({
            filters: { cartId: 'cart', userId: 'user' },
            pagination: undefined,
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
});
