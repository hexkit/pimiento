import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { StockLocationFixtures } from '../../../fulfillment/application/fixtures/StockLocationFixtures.js';
import { type FulfillmentDirectoryOutputPort } from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { TaxFixtures } from '../../../taxes/application/fixtures/TaxFixtures.js';
import { TaxServiceUnavailableError } from '../../../taxes/application/models/TaxServiceUnavailableError.js';
import { type TaxCalculationOutputPort } from '../../../taxes/application/ports/TaxCalculationOutputPort.js';
import { type TaxCalculation } from '../../../taxes/domain/models/TaxCalculation.js';
import { TaxCalculationType } from '../../../taxes/domain/models/TaxCalculationType.js';
import { buildTaxableOrder } from '../../domain/calculations/buildTaxableOrder.js';
import { resolveCompletedCart } from '../../domain/calculations/resolveCompletedCart.js';
import { CartIssue } from '../../domain/models/CartIssue.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { type CartResolver } from './CartResolver.js';
import { TaxedCartResolver } from './TaxedCartResolver.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');
const CALCULATION_FIXTURE: TaxCalculation = {
  taxLines: [TaxFixtures.anyItemLine, TaxFixtures.anyShippingMethodLine],
  total: { decimals: 2, value: 2595n },
  type: TaxCalculationType.calculated,
};

describe(TaxedCartResolver, () => {
  let cartResolverMock: Mocked<CartResolver>;
  let fulfillmentDirectoryOutputPortMock: Mocked<FulfillmentDirectoryOutputPort>;
  let taxCalculationOutputPortMock: Mocked<TaxCalculationOutputPort>;
  let taxedCartResolver: TaxedCartResolver;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    cartResolverMock = {
      resolveMany: vitest.fn(),
      resolveOne: vitest.fn(),
    } as Partial<Mocked<CartResolver>> as Mocked<CartResolver>;
    fulfillmentDirectoryOutputPortMock = {
      findCoveringServiceZoneIds: vitest.fn(),
      findDeliveringShippingOptions: vitest.fn(),
      findShippingOptions: vitest.fn(),
      findStockLocations: vitest.fn(),
    };
    taxCalculationOutputPortMock = { calculate: vitest.fn() };
    taxedCartResolver = new TaxedCartResolver(
      cartResolverMock,
      fulfillmentDirectoryOutputPortMock,
      taxCalculationOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.resolveMany', () => {
    describe('having two carts without issues, one with an issue, and a completed one', () => {
      describe('when called', () => {
        let completedCart: ResolvedCart;
        let result: unknown;

        beforeAll(async () => {
          completedCart = resolveCompletedCart(CartFixtures.withCompletedAt);
          cartResolverMock.resolveMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
            completedCart,
            { ...ResolvedCartFixtures.withoutItems, id: 'empty' },
            { ...ResolvedCartFixtures.any, id: 'other' },
          ]);
          fulfillmentDirectoryOutputPortMock.findStockLocations.mockResolvedValueOnce(
            [StockLocationFixtures.any],
          );
          taxCalculationOutputPortMock.calculate
            .mockResolvedValueOnce(CALCULATION_FIXTURE)
            .mockResolvedValueOnce({ type: TaxCalculationType.unknown });

          result = await taxedCartResolver.resolveMany(
            [CartFixtures.any, CartFixtures.withCompletedAt],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the carts', () => {
          expect(cartResolverMock.resolveMany).toHaveBeenCalledExactlyOnceWith(
            [CartFixtures.any, CartFixtures.withCompletedAt],
            DEADLINE_FIXTURE,
          );
        });

        it('should find the stock locations of both at once', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findStockLocations,
          ).toHaveBeenCalledExactlyOnceWith(
            [StockLocationFixtures.any.id],
            [CartFixtures.any.storeId],
            DEADLINE_FIXTURE,
          );
        });

        it('should calculate the taxes of both on the current date', () => {
          expect(
            taxCalculationOutputPortMock.calculate.mock.calls,
          ).toStrictEqual(
            [
              ResolvedCartFixtures.withOrigins,
              { ...ResolvedCartFixtures.withOrigins, id: 'other' },
            ].map((cart: ResolvedCart): unknown[] => [
              buildTaxableOrder(cart, '2026-12-31'),
              DEADLINE_FIXTURE,
            ]),
          );
        });

        it('should return the carts in order', () => {
          expect(result).toStrictEqual([
            ResolvedCartFixtures.withTaxes,
            completedCart,
            { ...ResolvedCartFixtures.withoutItems, id: 'empty' },
            {
              ...ResolvedCartFixtures.withOrigins,
              id: 'other',
              issues: [CartIssue.taxesUnknown],
            },
          ]);
        });
      });
    });

    describe('having no cart without issues', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartResolverMock.resolveMany.mockResolvedValueOnce([
            ResolvedCartFixtures.withoutItems,
          ]);
          result = await taxedCartResolver.resolveMany(
            [CartFixtures.withoutItems],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask no service', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findStockLocations,
          ).not.toHaveBeenCalled();
          expect(taxCalculationOutputPortMock.calculate).not.toHaveBeenCalled();
        });

        it('should return the carts', () => {
          expect(result).toStrictEqual([ResolvedCartFixtures.withoutItems]);
        });
      });
    });

    describe('having a stock location that is gone', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartResolverMock.resolveMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
          ]);
          fulfillmentDirectoryOutputPortMock.findStockLocations.mockResolvedValueOnce(
            [],
          );
          result = await taxedCartResolver.resolveMany(
            [CartFixtures.any],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not calculate the taxes', () => {
          expect(taxCalculationOutputPortMock.calculate).not.toHaveBeenCalled();
        });

        it('should return the cart with the issue', () => {
          expect(result).toStrictEqual([
            { ...ResolvedCartFixtures.any, issues: [CartIssue.taxesUnknown] },
          ]);
        });
      });
    });

    describe('having a tax service that is down', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          cartResolverMock.resolveMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
          ]);
          fulfillmentDirectoryOutputPortMock.findStockLocations.mockResolvedValueOnce(
            [StockLocationFixtures.any],
          );
          taxCalculationOutputPortMock.calculate.mockRejectedValueOnce(
            new TaxServiceUnavailableError(),
          );
          try {
            await taxedCartResolver.resolveMany(
              [CartFixtures.any],
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TaxServiceUnavailableError', () => {
          expect(TaxServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.resolveOne', () => {
    describe('having a cart without issues', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          cartResolverMock.resolveMany.mockResolvedValueOnce([
            ResolvedCartFixtures.any,
          ]);
          fulfillmentDirectoryOutputPortMock.findStockLocations.mockResolvedValueOnce(
            [StockLocationFixtures.any],
          );
          taxCalculationOutputPortMock.calculate.mockResolvedValueOnce(
            CALCULATION_FIXTURE,
          );
          result = await taxedCartResolver.resolveOne(
            CartFixtures.any,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the cart with its taxes', () => {
          expect(result).toStrictEqual(ResolvedCartFixtures.withTaxes);
        });
      });
    });
  });
});
