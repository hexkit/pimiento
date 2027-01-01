import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { indexBy } from '../../../collections/domain/calculations/indexBy.js';
import {
  type FulfillmentDirectoryOutputPort,
  fulfillmentDirectoryOutputPortIdentifier,
} from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { type ShippingOption } from '../../../fulfillment/domain/models/ShippingOption.js';
import { CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { PriceFinder } from '../../../prices/application/services/PriceFinder.js';
import { type Price } from '../../../prices/domain/models/Price.js';
import { type StoreCountryCurrencies } from '../../../prices/domain/models/StoreCountryCurrencies.js';
import { CatalogItemFinder } from '../../../productCatalog/application/services/CatalogItemFinder.js';
import { findPublishedProduct } from '../../../productCatalog/domain/calculations/findPublishedProduct.js';
import { type CatalogItems } from '../../../productCatalog/domain/models/CatalogItems.js';
import { type CatalogProductVariant } from '../../../productCatalog/domain/models/CatalogProductVariant.js';
import { resolveCart } from '../../domain/calculations/resolveCart.js';
import { resolveCompletedCart } from '../../domain/calculations/resolveCompletedCart.js';
import { type Cart } from '../../domain/models/Cart.js';
import { type CartAddress } from '../../domain/models/CartAddress.js';
import { type CartItem } from '../../domain/models/CartItem.js';
import { type CartShippingMethod } from '../../domain/models/CartShippingMethod.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';

@injectable()
export class CartResolver {
  readonly #catalogItemFinder: CatalogItemFinder;
  readonly #countryCurrencyFinder: CountryCurrencyFinder;
  readonly #fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort;
  readonly #priceFinder: PriceFinder;

  constructor(
    @inject(CatalogItemFinder)
    catalogItemFinder: CatalogItemFinder,
    @inject(CountryCurrencyFinder)
    countryCurrencyFinder: CountryCurrencyFinder,
    @inject(fulfillmentDirectoryOutputPortIdentifier)
    fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort,
    @inject(PriceFinder)
    priceFinder: PriceFinder,
  ) {
    this.#catalogItemFinder = catalogItemFinder;
    this.#countryCurrencyFinder = countryCurrencyFinder;
    this.#fulfillmentDirectoryOutputPort = fulfillmentDirectoryOutputPort;
    this.#priceFinder = priceFinder;
  }

  public async resolveMany(
    carts: readonly Cart[],
    deadline: Date,
  ): Promise<ResolvedCart[]> {
    const openCarts: Cart[] = carts.filter(
      (cart: Cart): boolean => cart.completedAt === null,
    );
    const resolvedOpenCartById: Map<string, ResolvedCart> = indexBy(
      await this.#resolveOpenCarts(openCarts, deadline),
      (cart: ResolvedCart): string => cart.id,
    );

    return carts.map(
      (cart: Cart): ResolvedCart =>
        resolvedOpenCartById.get(cart.id) ?? resolveCompletedCart(cart),
    );
  }

  public async resolveOne(cart: Cart, deadline: Date): Promise<ResolvedCart> {
    const [resolvedCart]: ResolvedCart[] = await this.resolveMany(
      [cart],
      deadline,
    );

    return resolvedCart as ResolvedCart;
  }

  async #resolveOpenCarts(
    carts: readonly Cart[],
    deadline: Date,
  ): Promise<ResolvedCart[]> {
    if (carts.length === 0) {
      return [];
    }

    const [
      catalogItems,
      shippingOptionById,
      coveringServiceZoneIdsByDelivery,
      storeCountryCurrencies,
    ]: [
      CatalogItems,
      Map<string, ShippingOption>,
      Map<string, Set<string>>,
      StoreCountryCurrencies,
    ] = await Promise.all([
      this.#findCatalogItems(carts, deadline),
      this.#findShippingOptions(carts, deadline),
      this.#findCoveringServiceZoneIds(carts, deadline),
      this.#countryCurrencyFinder.findMany(carts, deadline),
    ]);
    const pricesByPriceSetId: Map<string, Price[]> =
      await this.#priceFinder.findByPriceSetId(
        this.#listPriceSetIds(catalogItems, shippingOptionById),
        deadline,
      );

    return carts.map((cart: Cart): ResolvedCart => {
      const deliveryKey: string | null = this.#buildDeliveryKey(cart);

      return resolveCart(cart, {
        catalogItems,
        coveringServiceZoneIds:
          (deliveryKey === null
            ? undefined
            : coveringServiceZoneIdsByDelivery.get(deliveryKey)) ??
          new Set<string>(),
        currency: storeCountryCurrencies.find(cart),
        pricesByPriceSetId,
        shippingOptionById,
      });
    });
  }

  /** Carts of one store that go to the same place share their service zones. */
  #buildDeliveryKey({
    shippingAddress,
    shippingMethods,
    storeId,
  }: Cart): string | null {
    return shippingAddress === null || shippingMethods.length === 0
      ? null
      : JSON.stringify([
          storeId,
          shippingAddress.countryCode,
          shippingAddress.provinceCode,
          shippingAddress.city,
          shippingAddress.postalCode,
        ]);
  }

  async #findCatalogItems(
    carts: readonly Cart[],
    deadline: Date,
  ): Promise<CatalogItems> {
    const cartsWithItems: Cart[] = carts.filter(
      (cart: Cart): boolean => cart.items.length > 0,
    );

    return this.#catalogItemFinder.find(
      new Set<string>(
        cartsWithItems.flatMap((cart: Cart): string[] =>
          cart.items.map((item: CartItem): string => item.productVariantId),
        ),
      ),
      this.#listStoreIds(cartsWithItems),
      deadline,
    );
  }

  async #findCoveringServiceZoneIds(
    carts: readonly Cart[],
    deadline: Date,
  ): Promise<Map<string, Set<string>>> {
    const cartByDelivery: Map<string, Cart> = new Map<string, Cart>();

    for (const cart of carts) {
      const deliveryKey: string | null = this.#buildDeliveryKey(cart);

      if (deliveryKey !== null) {
        cartByDelivery.set(deliveryKey, cart);
      }
    }

    return new Map<string, Set<string>>(
      await Promise.all(
        Array.from(
          cartByDelivery,
          async ([deliveryKey, cart]: [string, Cart]): Promise<
            [string, Set<string>]
          > => [
            deliveryKey,
            new Set<string>(
              await this.#fulfillmentDirectoryOutputPort.findCoveringServiceZoneIds(
                cart.storeId,
                cart.shippingAddress as CartAddress,
                deadline,
              ),
            ),
          ],
        ),
      ),
    );
  }

  async #findShippingOptions(
    carts: readonly Cart[],
    deadline: Date,
  ): Promise<Map<string, ShippingOption>> {
    const cartsWithShippingMethods: Cart[] = carts.filter(
      (cart: Cart): boolean => cart.shippingMethods.length > 0,
    );

    return indexBy(
      await this.#fulfillmentDirectoryOutputPort.findShippingOptions(
        [
          ...new Set<string>(
            cartsWithShippingMethods.flatMap((cart: Cart): string[] =>
              cart.shippingMethods.map(
                (shippingMethod: CartShippingMethod): string =>
                  shippingMethod.shippingOptionId,
              ),
            ),
          ),
        ],
        [...this.#listStoreIds(cartsWithShippingMethods)],
        deadline,
      ),
      (shippingOption: ShippingOption): string => shippingOption.id,
    );
  }

  #listPriceSetIds(
    catalogItems: CatalogItems,
    shippingOptionById: ReadonlyMap<string, ShippingOption>,
  ): Set<string> {
    const publishedProductVariants: CatalogProductVariant[] = [
      ...catalogItems.productVariantById.values(),
    ].filter(
      (productVariant: CatalogProductVariant): boolean =>
        findPublishedProduct(catalogItems, productVariant.id) !== undefined,
    );

    return new Set<string>(
      [...publishedProductVariants, ...shippingOptionById.values()].map(
        ({ priceSetId }: { readonly priceSetId: string }): string => priceSetId,
      ),
    );
  }

  #listStoreIds(carts: readonly Cart[]): Set<string> {
    return new Set<string>(carts.map((cart: Cart): string => cart.storeId));
  }
}
