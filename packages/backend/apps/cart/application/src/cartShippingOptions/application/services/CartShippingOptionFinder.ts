import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { findRoundedPrice } from '../../../carts/domain/calculations/findRoundedPrice.js';
import { omitTooLargeAmount } from '../../../carts/domain/calculations/omitTooLargeAmount.js';
import { type Cart } from '../../../carts/domain/models/Cart.js';
import { type CartAddress } from '../../../carts/domain/models/CartAddress.js';
import { type CartItem } from '../../../carts/domain/models/CartItem.js';
import { type MoneyAmount } from '../../../carts/domain/models/MoneyAmount.js';
import {
  type FulfillmentDirectoryOutputPort,
  fulfillmentDirectoryOutputPortIdentifier,
} from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { type ShippingOption } from '../../../fulfillment/domain/models/ShippingOption.js';
import { PriceFinder } from '../../../prices/application/services/PriceFinder.js';
import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type Price } from '../../../prices/domain/models/Price.js';
import { CatalogItemFinder } from '../../../productCatalog/application/services/CatalogItemFinder.js';
import { findPublishedProduct } from '../../../productCatalog/domain/calculations/findPublishedProduct.js';
import { type CatalogItems } from '../../../productCatalog/domain/models/CatalogItems.js';
import { compareCartShippingOptions } from '../../domain/calculations/compareCartShippingOptions.js';
import { type CartShippingOption } from '../../domain/models/CartShippingOption.js';

@injectable()
export class CartShippingOptionFinder {
  readonly #catalogItemFinder: CatalogItemFinder;
  readonly #fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort;
  readonly #priceFinder: PriceFinder;

  constructor(
    @inject(CatalogItemFinder)
    catalogItemFinder: CatalogItemFinder,
    @inject(fulfillmentDirectoryOutputPortIdentifier)
    fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort,
    @inject(PriceFinder)
    priceFinder: PriceFinder,
  ) {
    this.#catalogItemFinder = catalogItemFinder;
    this.#fulfillmentDirectoryOutputPort = fulfillmentDirectoryOutputPort;
    this.#priceFinder = priceFinder;
  }

  /** The shipping options the open cart can use, among the identifiers if set. */
  public async find(
    cart: Cart,
    currency: Currency,
    ids: readonly string[] | undefined,
    deadline: Date,
  ): Promise<CartShippingOption[]> {
    if (cart.items.length === 0 || cart.shippingAddress === null) {
      return [];
    }

    const shippingOptions: ShippingOption[] =
      await this.#findDeliveringShippingOptions(
        cart,
        cart.shippingAddress,
        ids,
        deadline,
      );
    const pricesByPriceSetId: Map<string, Price[]> =
      await this.#priceFinder.findByPriceSetId(
        new Set<string>(
          shippingOptions.map(
            (shippingOption: ShippingOption): string =>
              shippingOption.priceSetId,
          ),
        ),
        deadline,
      );

    return shippingOptions
      .flatMap((shippingOption: ShippingOption): CartShippingOption[] => {
        const amount: MoneyAmount | null = omitTooLargeAmount(
          findRoundedPrice(
            pricesByPriceSetId.get(shippingOption.priceSetId) ?? [],
            currency,
          ),
        );

        return amount === null
          ? []
          : [
              {
                amount,
                currencyCode: currency.code,
                id: shippingOption.id,
                name: shippingOption.name,
                shippingProfileId: shippingOption.shippingProfileId,
              },
            ];
      })
      .sort(compareCartShippingOptions);
  }

  async #findDeliveringShippingOptions(
    cart: Cart,
    shippingAddress: CartAddress,
    ids: readonly string[] | undefined,
    deadline: Date,
  ): Promise<ShippingOption[]> {
    const [shippingProfileIds, serviceZoneIds]: [string[], string[]] =
      await Promise.all([
        this.#findShippingProfileIds(cart, deadline),
        this.#fulfillmentDirectoryOutputPort.findCoveringServiceZoneIds(
          cart.storeId,
          shippingAddress,
          deadline,
        ),
      ]);

    return this.#fulfillmentDirectoryOutputPort.findDeliveringShippingOptions(
      { ids, serviceZoneIds, shippingProfileIds, storeId: cart.storeId },
      deadline,
    );
  }

  async #findShippingProfileIds(cart: Cart, deadline: Date): Promise<string[]> {
    const productVariantIds: Set<string> = new Set<string>(
      cart.items.map((item: CartItem): string => item.productVariantId),
    );
    const catalogItems: CatalogItems = await this.#catalogItemFinder.find(
      productVariantIds,
      new Set<string>([cart.storeId]),
      deadline,
    );
    const shippingProfileIds: Set<string> = new Set<string>();

    for (const productVariantId of productVariantIds) {
      const shippingProfileId: string | null | undefined = findPublishedProduct(
        catalogItems,
        productVariantId,
      )?.shippingProfileId;

      if (shippingProfileId !== undefined && shippingProfileId !== null) {
        shippingProfileIds.add(shippingProfileId);
      }
    }

    return [...shippingProfileIds];
  }
}
