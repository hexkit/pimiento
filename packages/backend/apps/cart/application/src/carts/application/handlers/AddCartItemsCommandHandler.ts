import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { PriceFinder } from '../../../prices/application/services/PriceFinder.js';
import { type Currency } from '../../../prices/domain/models/Currency.js';
import { type Price } from '../../../prices/domain/models/Price.js';
import { CatalogItemFinder } from '../../../productCatalog/application/services/CatalogItemFinder.js';
import { findPublishedProduct } from '../../../productCatalog/domain/calculations/findPublishedProduct.js';
import { type CatalogItems } from '../../../productCatalog/domain/models/CatalogItems.js';
import { type CatalogProduct } from '../../../productCatalog/domain/models/CatalogProduct.js';
import { type CatalogProductVariant } from '../../../productCatalog/domain/models/CatalogProductVariant.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { findLowestPrice } from '../../domain/calculations/findLowestPrice.js';
import { isValidCartItemQuantity } from '../../domain/calculations/isValidCartItemQuantity.js';
import { sumItemQuantities } from '../../domain/calculations/sumItemQuantities.js';
import { MAXIMUM_CART_ITEMS } from '../../domain/data/cartLimits.js';
import { type Cart } from '../../domain/models/Cart.js';
import { AddCartItemsCommand } from '../models/AddCartItemsCommand.js';
import { CartCountryChangedError } from '../models/CartCountryChangedError.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { type CartItemSnapshot } from '../models/CartItemSnapshot.js';
import { type CartItemToAdd } from '../models/CartItemToAdd.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { ProductVariantNotFoundError } from '../models/ProductVariantNotFoundError.js';
import { ProductVariantNotPricedError } from '../models/ProductVariantNotPricedError.js';
import { ProductVariantNotShippableError } from '../models/ProductVariantNotShippableError.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';
import { OpenCartFinder } from '../services/OpenCartFinder.js';

@CommandHandler({
  command: AddCartItemsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddCartItemsCommandHandler implements CqrsCommandHandler<AddCartItemsCommand> {
  readonly #catalogItemFinder: CatalogItemFinder;
  readonly #countryCurrencyFinder: CountryCurrencyFinder;
  readonly #openCartFinder: OpenCartFinder;
  readonly #priceFinder: PriceFinder;
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(CatalogItemFinder)
    catalogItemFinder: CatalogItemFinder,
    @inject(CountryCurrencyFinder)
    countryCurrencyFinder: CountryCurrencyFinder,
    @inject(OpenCartFinder)
    openCartFinder: OpenCartFinder,
    @inject(PriceFinder)
    priceFinder: PriceFinder,
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#catalogItemFinder = catalogItemFinder;
    this.#countryCurrencyFinder = countryCurrencyFinder;
    this.#openCartFinder = openCartFinder;
    this.#priceFinder = priceFinder;
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: AddCartItemsCommand): Promise<void> {
    const deadline: Date = buildDeadline();

    if (!this.#isValid(command)) {
      throw new CartInvalidError();
    }

    const cart: Cart = await this.#openCartFinder.findOrThrow({
      id: command.cartId,
      userId: command.userId,
    });

    if (
      command.expectedCountryCode !== undefined &&
      command.expectedCountryCode !== cart.countryCode
    ) {
      throw new CartCountryChangedError();
    }

    const items: CartItemToAdd[] = sumItemQuantities(command.items);

    if (
      !items.every((item: CartItemToAdd): boolean =>
        isUuid(item.productVariantId),
      )
    ) {
      throw new ProductVariantNotFoundError();
    }

    const [currency, catalogItems]: [Currency | null, CatalogItems] =
      await Promise.all([
        this.#countryCurrencyFinder.findOne(cart, deadline),
        this.#catalogItemFinder.find(
          new Set<string>(
            items.map((item: CartItemToAdd): string => item.productVariantId),
          ),
          new Set<string>([cart.storeId]),
          deadline,
        ),
      ]);

    if (currency === null) {
      throw new CountryNotServedError();
    }

    const itemSnapshots: CartItemSnapshot[] = items.map(
      (item: CartItemToAdd): CartItemSnapshot =>
        this.#buildItemSnapshot(item, catalogItems),
    );

    await this.#assertPriced(itemSnapshots, catalogItems, currency, deadline);
    this.#assertShippable(itemSnapshots, catalogItems);

    await this.#cartPersistenceOutputPort.addItems(
      {
        expectedCountryCode: command.expectedCountryCode,
        id: cart.id,
        userId: cart.userId,
      },
      itemSnapshots,
      deadline,
    );
  }

  async #assertPriced(
    items: readonly CartItemSnapshot[],
    { productVariantById }: CatalogItems,
    currency: Currency,
    deadline: Date,
  ): Promise<void> {
    const priceSetIds: Set<string> = new Set<string>(
      items.map(
        (item: CartItemSnapshot): string =>
          (
            productVariantById.get(
              item.productVariantId,
            ) as CatalogProductVariant
          ).priceSetId,
      ),
    );
    const pricesByPriceSetId: Map<string, Price[]> =
      await this.#priceFinder.findByPriceSetId(priceSetIds, deadline);

    for (const priceSetId of priceSetIds) {
      if (
        findLowestPrice(
          pricesByPriceSetId.get(priceSetId) ?? [],
          currency.code,
        ) === null
      ) {
        throw new ProductVariantNotPricedError();
      }
    }
  }

  #assertShippable(
    items: readonly CartItemSnapshot[],
    { productById }: CatalogItems,
  ): void {
    if (
      items.some(
        (item: CartItemSnapshot): boolean =>
          productById.get(item.productId)?.shippingProfileId === null,
      )
    ) {
      throw new ProductVariantNotShippableError();
    }
  }

  #buildItemSnapshot(
    item: CartItemToAdd,
    catalogItems: CatalogItems,
  ): CartItemSnapshot {
    const productVariant: CatalogProductVariant | undefined =
      catalogItems.productVariantById.get(item.productVariantId);
    const product: CatalogProduct | undefined = findPublishedProduct(
      catalogItems,
      item.productVariantId,
    );

    if (productVariant === undefined || product === undefined) {
      throw new ProductVariantNotFoundError();
    }

    return {
      id: item.id,
      productId: product.id,
      productTitle: product.title,
      productVariantId: productVariant.id,
      quantity: item.quantity,
      thumbnail: productVariant.thumbnail ?? product.thumbnail,
      variantTitle: productVariant.title,
    };
  }

  #isValid({ items }: AddCartItemsCommand): boolean {
    return (
      items.length > 0 &&
      items.length <= MAXIMUM_CART_ITEMS &&
      items.every((item: CartItemToAdd): boolean =>
        isValidCartItemQuantity(item.quantity),
      )
    );
  }
}
