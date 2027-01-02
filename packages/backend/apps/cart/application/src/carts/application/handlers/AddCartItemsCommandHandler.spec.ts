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
import { type PriceFinder } from '../../../prices/application/services/PriceFinder.js';
import { CatalogItemsFixtures } from '../../../productCatalog/application/fixtures/CatalogItemsFixtures.js';
import { type CatalogItemFinder } from '../../../productCatalog/application/services/CatalogItemFinder.js';
import { CartFixtures } from '../fixtures/CartFixtures.js';
import { AddCartItemsCommand } from '../models/AddCartItemsCommand.js';
import { CartCountryChangedError } from '../models/CartCountryChangedError.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { type CartItemToAdd } from '../models/CartItemToAdd.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { ProductVariantNotFoundError } from '../models/ProductVariantNotFoundError.js';
import { ProductVariantNotPricedError } from '../models/ProductVariantNotPricedError.js';
import { ProductVariantNotShippableError } from '../models/ProductVariantNotShippableError.js';
import { type CartPersistenceOutputPort } from '../ports/CartPersistenceOutputPort.js';
import { type OpenCartFinder } from '../services/OpenCartFinder.js';
import { AddCartItemsCommandHandler } from './AddCartItemsCommandHandler.js';

const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

describe(AddCartItemsCommandHandler, () => {
  let catalogItemFinderMock: Mocked<CatalogItemFinder>;
  let countryCurrencyFinderMock: Mocked<CountryCurrencyFinder>;
  let openCartFinderMock: Mocked<OpenCartFinder>;
  let priceFinderMock: Mocked<PriceFinder>;
  let cartPersistenceOutputPortMock: Mocked<CartPersistenceOutputPort>;
  let addCartItemsCommandHandler: AddCartItemsCommandHandler;

  beforeAll(() => {
    vitest.useFakeTimers({ now: new Date('2026-12-31T10:00:00.000Z') });

    catalogItemFinderMock = { find: vitest.fn() } as Partial<
      Mocked<CatalogItemFinder>
    > as Mocked<CatalogItemFinder>;
    countryCurrencyFinderMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    } as Partial<
      Mocked<CountryCurrencyFinder>
    > as Mocked<CountryCurrencyFinder>;
    openCartFinderMock = { findOrThrow: vitest.fn() } as Partial<
      Mocked<OpenCartFinder>
    > as Mocked<OpenCartFinder>;
    priceFinderMock = { findByPriceSetId: vitest.fn() } as Partial<
      Mocked<PriceFinder>
    > as Mocked<PriceFinder>;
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
    addCartItemsCommandHandler = new AddCartItemsCommandHandler(
      catalogItemFinderMock,
      countryCurrencyFinderMock,
      openCartFinderMock,
      priceFinderMock,
      cartPersistenceOutputPortMock,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.handle', () => {
    describe('having two entries of one product variant, one in upper case', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofProductVariant.priceSetId,
                [PriceFixtures.ofProductVariant],
              ],
            ]),
          );
          await addCartItemsCommandHandler.handle(
            new AddCartItemsCommand({
              cartId: CartFixtures.any.id,
              expectedCountryCode: CartFixtures.any.countryCode,
              items: [
                {
                  id: 'item',
                  productVariantId: CartFixtures.anyItem.productVariantId,
                  quantity: 2,
                },
                {
                  id: 'other',
                  productVariantId:
                    CartFixtures.anyItem.productVariantId.toUpperCase(),
                  quantity: 3,
                },
              ],
              userId: CartFixtures.any.userId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the open cart of the user', () => {
          expect(
            openCartFinderMock.findOrThrow,
          ).toHaveBeenCalledExactlyOnceWith({
            id: CartFixtures.any.id,
            userId: CartFixtures.any.userId,
          });
        });

        it('should find the product variant in the store of the cart', () => {
          expect(catalogItemFinderMock.find).toHaveBeenCalledExactlyOnceWith(
            new Set([CartFixtures.anyItem.productVariantId]),
            new Set([CartFixtures.any.storeId]),
            DEADLINE_FIXTURE,
          );
        });

        it('should find its prices', () => {
          expect(
            priceFinderMock.findByPriceSetId,
          ).toHaveBeenCalledExactlyOnceWith(
            new Set([PriceFixtures.ofProductVariant.priceSetId]),
            DEADLINE_FIXTURE,
          );
        });

        it('should add one item with both quantities', () => {
          expect(
            cartPersistenceOutputPortMock.addItems,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              expectedCountryCode: CartFixtures.any.countryCode,
              id: CartFixtures.any.id,
              userId: CartFixtures.any.userId,
            },
            [
              {
                id: 'item',
                productId: CatalogItemsFixtures.anyProduct.id,
                productTitle: 'Current product',
                productVariantId: CartFixtures.anyItem.productVariantId,
                quantity: 5,
                thumbnail: 'https://example.com/product.png',
                variantTitle: 'Current variant',
              },
            ],
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having a product variant with its own thumbnail', () => {
      describe('when called', () => {
        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.withProduct(CatalogItemsFixtures.anyProduct, {
              ...CatalogItemsFixtures.anyProductVariant,
              thumbnail: 'https://example.com/variant.png',
            }),
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofProductVariant.priceSetId,
                [PriceFixtures.ofProductVariant],
              ],
            ]),
          );
          await addCartItemsCommandHandler.handle(
            new AddCartItemsCommand({
              cartId: CartFixtures.any.id,
              items: [
                {
                  id: 'item',
                  productVariantId: CartFixtures.anyItem.productVariantId,
                  quantity: 2,
                },
              ],
              userId: CartFixtures.any.userId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should keep that thumbnail', () => {
          expect(
            cartPersistenceOutputPortMock.addItems,
          ).toHaveBeenCalledExactlyOnceWith(
            {
              expectedCountryCode: undefined,
              id: CartFixtures.any.id,
              userId: CartFixtures.any.userId,
            },
            [
              {
                id: 'item',
                productId: CatalogItemsFixtures.anyProduct.id,
                productTitle: 'Current product',
                productVariantId: CartFixtures.anyItem.productVariantId,
                quantity: 2,
                thumbnail: 'https://example.com/variant.png',
                variantTitle: 'Current variant',
              },
            ],
            DEADLINE_FIXTURE,
          );
        });
      });
    });

    describe('having another country than the one of the cart', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                expectedCountryCode: 'PT',
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 2,
                  },
                ],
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

        it('should throw a CartCountryChangedError', () => {
          expect(CartCountryChangedError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a product variant that does not exist', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.empty,
          );
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 2,
                  },
                ],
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

        it('should throw a ProductVariantNotFoundError', () => {
          expect(ProductVariantNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a product that is not published', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.withProduct({
              ...CatalogItemsFixtures.anyProduct,
              isPublished: false,
            }),
          );
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 2,
                  },
                ],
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

        it('should throw a ProductVariantNotFoundError', () => {
          expect(ProductVariantNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a malformed product variant id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  { id: 'item', productVariantId: 'malformed', quantity: 2 },
                ],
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

        it('should throw a ProductVariantNotFoundError', () => {
          expect(ProductVariantNotFoundError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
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
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 2,
                  },
                ],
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
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no price in the currency', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofProductVariant.priceSetId,
                [{ ...PriceFixtures.ofProductVariant, currencyCode: 'usd' }],
              ],
            ]),
          );
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 2,
                  },
                ],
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

        it('should throw a ProductVariantNotPricedError', () => {
          expect(ProductVariantNotPricedError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no price at all', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.any,
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(new Map());
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 2,
                  },
                ],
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

        it('should throw a ProductVariantNotPricedError', () => {
          expect(ProductVariantNotPricedError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a product without a shipping profile', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          openCartFinderMock.findOrThrow.mockResolvedValueOnce(
            CartFixtures.any,
          );
          countryCurrencyFinderMock.findOne.mockResolvedValueOnce(
            PriceFixtures.anyCurrency,
          );
          catalogItemFinderMock.find.mockResolvedValueOnce(
            CatalogItemsFixtures.withProduct({
              ...CatalogItemsFixtures.anyProduct,
              shippingProfileId: null,
            }),
          );
          priceFinderMock.findByPriceSetId.mockResolvedValueOnce(
            new Map([
              [
                PriceFixtures.ofProductVariant.priceSetId,
                [PriceFixtures.ofProductVariant],
              ],
            ]),
          );
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 2,
                  },
                ],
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

        it('should throw a ProductVariantNotShippableError', () => {
          expect(ProductVariantNotShippableError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having no entries', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [],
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

        it('should throw a CartInvalidError', () => {
          expect(CartInvalidError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having 101 entries', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: Array.from({ length: 101 }, (): CartItemToAdd => ({
                  id: 'item',
                  productVariantId: CartFixtures.anyItem.productVariantId,
                  quantity: 1,
                })),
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

        it('should throw a CartInvalidError', () => {
          expect(CartInvalidError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a quantity of zero', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await addCartItemsCommandHandler.handle(
              new AddCartItemsCommand({
                cartId: CartFixtures.any.id,
                items: [
                  {
                    id: 'item',
                    productVariantId: CartFixtures.anyItem.productVariantId,
                    quantity: 0,
                  },
                ],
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

        it('should throw a CartInvalidError', () => {
          expect(CartInvalidError.is(thrown)).toBe(true);
        });

        it('should not store anything', () => {
          expect(cartPersistenceOutputPortMock.addItems).not.toHaveBeenCalled();
        });
      });
    });
  });
});
