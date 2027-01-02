import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ShippingOptionFixtures } from '../../../fulfillment/application/fixtures/ShippingOptionFixtures.js';
import { type FulfillmentDirectoryOutputPort } from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { type CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { type PriceFinder } from '../../../prices/application/services/PriceFinder.js';
import { StoreCountryCurrencies } from '../../../prices/domain/models/StoreCountryCurrencies.js';
import { CatalogItemsFixtures } from '../../../productCatalog/application/fixtures/CatalogItemsFixtures.js';
import { ProductServiceUnavailableError } from '../../../productCatalog/application/models/ProductServiceUnavailableError.js';
import { type CatalogItemFinder } from '../../../productCatalog/application/services/CatalogItemFinder.js';
import { resolveCompletedCart } from '../../domain/calculations/resolveCompletedCart.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { ResolvedCartFixtures } from '../fixtures/ResolvedCartFixtures.js';
import { CartResolver } from './CartResolver.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

function buildStoreCountryCurrencies(): StoreCountryCurrencies {
  const storeCountryCurrencies: StoreCountryCurrencies =
    new StoreCountryCurrencies();

  storeCountryCurrencies.set(CartFixtures.any, PriceFixtures.anyCurrency);

  return storeCountryCurrencies;
}

describe(CartResolver, () => {
  let catalogItemFinderMock: Mocked<CatalogItemFinder>;
  let countryCurrencyFinderMock: Mocked<CountryCurrencyFinder>;
  let fulfillmentDirectoryOutputPortMock: Mocked<FulfillmentDirectoryOutputPort>;
  let priceFinderMock: Mocked<PriceFinder>;
  let cartResolver: CartResolver;

  beforeAll(() => {
    catalogItemFinderMock = { find: vitest.fn() } as Partial<
      Mocked<CatalogItemFinder>
    > as Mocked<CatalogItemFinder>;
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
    priceFinderMock = { findByPriceSetId: vitest.fn() } as Partial<
      Mocked<PriceFinder>
    > as Mocked<PriceFinder>;
    cartResolver = new CartResolver(
      catalogItemFinderMock,
      countryCurrencyFinderMock,
      fulfillmentDirectoryOutputPortMock,
      priceFinderMock,
    );
  });

  describe('.resolveMany', () => {
    describe('having two open carts with the same address and a completed one', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds.mockResolvedValue(
            [ShippingOptionFixtures.any.serviceZoneId],
          );
          countryCurrencyFinderMock.findMany.mockResolvedValueOnce(
            buildStoreCountryCurrencies(),
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofProductVariant.priceSetId,
                [PriceFixtures.ofProductVariant],
              ],
              [
                PriceFixtures.ofShippingOption.priceSetId,
                [PriceFixtures.ofShippingOption],
              ],
            ]),
          );
          result = await cartResolver.resolveMany(
            [
              CartFixtures.any,
              CartFixtures.withCompletedAt,
              { ...CartFixtures.any, id: 'other' },
            ],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the product variants of both at once', () => {
          expect(catalogItemFinderMock.find).toHaveBeenCalledExactlyOnceWith(
            new Set([CartFixtures.anyItem.productVariantId]),
            new Set([CartFixtures.any.storeId]),
            DEADLINE_FIXTURE,
          );
        });

        it('should find the shipping options of both at once', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findShippingOptions,
          ).toHaveBeenCalledExactlyOnceWith(
            [CartFixtures.anyShippingMethod.shippingOptionId],
            [CartFixtures.any.storeId],
            DEADLINE_FIXTURE,
          );
        });

        it('should find the service zones of the address once', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any.storeId,
            CartFixtures.any.shippingAddress,
            DEADLINE_FIXTURE,
          );
        });

        it('should find the prices of both at once', () => {
          expect(
            priceFinderMock.findByPriceSetId,
          ).toHaveBeenCalledExactlyOnceWith(
            new Set([
              PriceFixtures.ofProductVariant.priceSetId,
              PriceFixtures.ofShippingOption.priceSetId,
            ]),
            DEADLINE_FIXTURE,
          );
        });

        it('should return the resolved carts in order', () => {
          expect(result).toStrictEqual([
            ResolvedCartFixtures.any,
            resolveCompletedCart(CartFixtures.withCompletedAt),
            { ...ResolvedCartFixtures.any, id: 'other' },
          ]);
        });
      });
    });

    describe('having a cart whose product is not published', () => {
      describe('when called', () => {
        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.withProduct({
              ...CatalogItemsFixtures.anyProduct,
              isPublished: false,
            }),
          );
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds.mockResolvedValue(
            [ShippingOptionFixtures.any.serviceZoneId],
          );
          countryCurrencyFinderMock.findMany.mockResolvedValueOnce(
            buildStoreCountryCurrencies(),
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofProductVariant.priceSetId,
                [PriceFixtures.ofProductVariant],
              ],
              [
                PriceFixtures.ofShippingOption.priceSetId,
                [PriceFixtures.ofShippingOption],
              ],
            ]),
          );
          await cartResolver.resolveMany([CartFixtures.any], DEADLINE_FIXTURE);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not ask for the price of its product variant', () => {
          expect(
            priceFinderMock.findByPriceSetId,
          ).toHaveBeenCalledExactlyOnceWith(
            new Set([PriceFixtures.ofShippingOption.priceSetId]),
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having an open cart without items and shipping methods', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.empty,
          );
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [],
          );
          countryCurrencyFinderMock.findMany.mockResolvedValueOnce(
            buildStoreCountryCurrencies(),
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(new Map());
          result = await cartResolver.resolveMany(
            [CartFixtures.withoutItems],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should look for no product variant', () => {
          expect(catalogItemFinderMock.find).toHaveBeenCalledExactlyOnceWith(
            new Set(),
            new Set(),
            DEADLINE_FIXTURE,
          );
        });

        it('should look for no shipping option', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findShippingOptions,
          ).toHaveBeenCalledExactlyOnceWith([], [], DEADLINE_FIXTURE);
        });

        it('should not ask for service zones', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds,
          ).not.toHaveBeenCalled();
        });

        it('should look for no price', () => {
          expect(
            priceFinderMock.findByPriceSetId,
          ).toHaveBeenCalledExactlyOnceWith(new Set(), DEADLINE_FIXTURE);
        });

        it('should return the resolved cart', () => {
          expect(result).toStrictEqual([ResolvedCartFixtures.withoutItems]);
        });
      });
    });

    describe('having only a completed cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartResolver.resolveMany(
            [CartFixtures.withCompletedAt],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask no service', () => {
          expect(
            [
              catalogItemFinderMock.find,
              countryCurrencyFinderMock.findMany,
              fulfillmentDirectoryOutputPortMock.findShippingOptions,
              priceFinderMock.findByPriceSetId,
            ].flatMap(
              ({ mock }: { mock: { calls: unknown[][] } }): unknown[] =>
                mock.calls,
            ),
          ).toStrictEqual([]);
        });

        it('should return what it kept', () => {
          expect(result).toStrictEqual([
            resolveCompletedCart(CartFixtures.withCompletedAt),
          ]);
        });
      });
    });

    describe('having a service that fails', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          catalogItemFinderMock.find.mockRejectedValueOnce(
            new ProductServiceUnavailableError(),
          );
          fulfillmentDirectoryOutputPortMock.findShippingOptions.mockResolvedValueOnce(
            [],
          );
          countryCurrencyFinderMock.findMany.mockResolvedValueOnce(
            buildStoreCountryCurrencies(),
          );
          try {
            await cartResolver.resolveMany(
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

        it('should throw a ProductServiceUnavailableError', () => {
          expect(ProductServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });

  describe('.resolveOne', () => {
    describe('having a completed cart', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartResolver.resolveOne(
            CartFixtures.withCompletedAt,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return the resolved cart', () => {
          expect(result).toStrictEqual(
            resolveCompletedCart(CartFixtures.withCompletedAt),
          );
        });
      });
    });
  });
});
