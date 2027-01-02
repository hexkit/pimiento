import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { CartFixtures } from '../../../carts/application/fixtures/CartFixtures.js';
import { ShippingOptionFixtures } from '../../../fulfillment/application/fixtures/ShippingOptionFixtures.js';
import { type FulfillmentDirectoryOutputPort } from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { PriceFixtures } from '../../../prices/application/fixtures/PriceFixtures.js';
import { type PriceFinder } from '../../../prices/application/services/PriceFinder.js';
import { CatalogItemsFixtures } from '../../../productCatalog/application/fixtures/CatalogItemsFixtures.js';
import { type CatalogItemFinder } from '../../../productCatalog/application/services/CatalogItemFinder.js';
import { CartShippingOptionFixtures } from '../fixtures/CartShippingOptionFixtures.js';
import { CartShippingOptionFinder } from './CartShippingOptionFinder.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(CartShippingOptionFinder, () => {
  let catalogItemFinderMock: Mocked<CatalogItemFinder>;
  let fulfillmentDirectoryOutputPortMock: Mocked<FulfillmentDirectoryOutputPort>;
  let priceFinderMock: Mocked<PriceFinder>;
  let cartShippingOptionFinder: CartShippingOptionFinder;

  beforeAll(() => {
    catalogItemFinderMock = { find: vitest.fn() } as Partial<
      Mocked<CatalogItemFinder>
    > as Mocked<CatalogItemFinder>;
    fulfillmentDirectoryOutputPortMock = {
      findCoveringServiceZoneIds: vitest.fn(),
      findDeliveringShippingOptions: vitest.fn(),
      findShippingOptions: vitest.fn(),
      findStockLocations: vitest.fn(),
    };
    priceFinderMock = { findByPriceSetId: vitest.fn() } as Partial<
      Mocked<PriceFinder>
    > as Mocked<PriceFinder>;
    cartShippingOptionFinder = new CartShippingOptionFinder(
      catalogItemFinderMock,
      fulfillmentDirectoryOutputPortMock,
      priceFinderMock,
    );
  });

  describe('.find', () => {
    describe('having two shipping options that fit', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds.mockResolvedValueOnce(
            ['zone'],
          );
          fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions.mockResolvedValueOnce(
            [
              ShippingOptionFixtures.any,
              {
                ...ShippingOptionFixtures.any,
                id: 'another',
                name: 'Another option',
              },
            ],
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofShippingOption.priceSetId,
                [PriceFixtures.ofShippingOption],
              ],
            ]),
          );
          result = await cartShippingOptionFinder.find(
            CartFixtures.any,
            PriceFixtures.anyCurrency,
            ['option'],
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the service zones of the address', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds,
          ).toHaveBeenCalledExactlyOnceWith(
            CartFixtures.any.storeId,
            CartFixtures.any.shippingAddress,
            DEADLINE_FIXTURE,
          );
        });

        it('should find the shipping options for the profiles of the items', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              ids: ['option'],
              serviceZoneIds: ['zone'],
              shippingProfileIds: [
                ShippingOptionFixtures.any.shippingProfileId,
              ],
              storeId: CartFixtures.any.storeId,
            },
            DEADLINE_FIXTURE,
          );
        });

        it('should return them by name', () => {
          expect(result).toStrictEqual([
            {
              ...CartShippingOptionFixtures.any,
              id: 'another',
              name: 'Another option',
            },
            CartShippingOptionFixtures.any,
          ]);
        });
      });
    });

    describe('having a shipping option without a price in the currency', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds.mockResolvedValueOnce(
            ['zone'],
          );
          fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(new Map());
          result = await cartShippingOptionFinder.find(
            CartFixtures.any,
            PriceFixtures.anyCurrency,
            undefined,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a price that is too large in the decimals of the currency', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds.mockResolvedValueOnce(
            ['zone'],
          );
          fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofShippingOption.priceSetId,
                [
                  {
                    ...PriceFixtures.ofShippingOption,
                    decimals: 0,
                    value: 9007199254740991n,
                  },
                ],
              ],
            ]),
          );
          result = await cartShippingOptionFinder.find(
            CartFixtures.any,
            PriceFixtures.anyCurrency,
            undefined,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a product without a shipping profile', () => {
      describe('when called', () => {
        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.withProduct({
              ...CatalogItemsFixtures.anyProduct,
              shippingProfileId: null,
            }),
          );
          fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds.mockResolvedValueOnce(
            ['zone'],
          );
          fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions.mockResolvedValueOnce(
            [],
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(new Map());
          await cartShippingOptionFinder.find(
            CartFixtures.any,
            PriceFixtures.anyCurrency,
            undefined,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should look for no shipping profile', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              ids: undefined,
              serviceZoneIds: ['zone'],
              shippingProfileIds: [],
              storeId: CartFixtures.any.storeId,
            },
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having a product that is not published', () => {
      describe('when called', () => {
        beforeAll(async () => {
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.withProduct({
              ...CatalogItemsFixtures.anyProduct,
              isPublished: false,
            }),
          );
          fulfillmentDirectoryOutputPortMock.findCoveringServiceZoneIds.mockResolvedValueOnce(
            ['zone'],
          );
          fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions.mockResolvedValueOnce(
            [],
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(new Map());
          await cartShippingOptionFinder.find(
            CartFixtures.any,
            PriceFixtures.anyCurrency,
            undefined,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should look for no shipping profile', () => {
          expect(
            fulfillmentDirectoryOutputPortMock.findDeliveringShippingOptions,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              ids: undefined,
              serviceZoneIds: ['zone'],
              shippingProfileIds: [],
              storeId: CartFixtures.any.storeId,
            },
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having no shipping address', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartShippingOptionFinder.find(
            { ...CartFixtures.any, shippingAddress: null },
            PriceFixtures.anyCurrency,
            undefined,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having no items', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await cartShippingOptionFinder.find(
            { ...CartFixtures.any, items: [] },
            PriceFixtures.anyCurrency,
            undefined,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask no service', () => {
          expect(catalogItemFinderMock.find).not.toHaveBeenCalled();
        });

        it('should return none', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });
  });
});
