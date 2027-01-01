import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { CartShippingOptionFinder } from '../../../cartShippingOptions/application/services/CartShippingOptionFinder.js';
import { type CartShippingOption } from '../../../cartShippingOptions/domain/models/CartShippingOption.js';
import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import {
  type FulfillmentDirectoryOutputPort,
  fulfillmentDirectoryOutputPortIdentifier,
} from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { type ShippingOption } from '../../../fulfillment/domain/models/ShippingOption.js';
import { CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { type Currency } from '../../../prices/domain/models/Currency.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type Cart } from '../../domain/models/Cart.js';
import { AddCartShippingMethodCommand } from '../models/AddCartShippingMethodCommand.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { ShippingOptionNotAvailableError } from '../models/ShippingOptionNotAvailableError.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';
import { OpenCartFinder } from '../services/OpenCartFinder.js';

@CommandHandler({
  command: AddCartShippingMethodCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddCartShippingMethodCommandHandler implements CqrsCommandHandler<AddCartShippingMethodCommand> {
  readonly #cartShippingOptionFinder: CartShippingOptionFinder;
  readonly #countryCurrencyFinder: CountryCurrencyFinder;
  readonly #fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort;
  readonly #openCartFinder: OpenCartFinder;
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(CartShippingOptionFinder)
    cartShippingOptionFinder: CartShippingOptionFinder,
    @inject(CountryCurrencyFinder)
    countryCurrencyFinder: CountryCurrencyFinder,
    @inject(fulfillmentDirectoryOutputPortIdentifier)
    fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort,
    @inject(OpenCartFinder)
    openCartFinder: OpenCartFinder,
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#cartShippingOptionFinder = cartShippingOptionFinder;
    this.#countryCurrencyFinder = countryCurrencyFinder;
    this.#fulfillmentDirectoryOutputPort = fulfillmentDirectoryOutputPort;
    this.#openCartFinder = openCartFinder;
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: AddCartShippingMethodCommand): Promise<void> {
    const deadline: Date = buildDeadline();
    const cart: Cart = await this.#openCartFinder.findOrThrow({
      id: command.cartId,
      userId: command.userId,
    });

    if (!isUuid(command.shippingOptionId)) {
      throw new ShippingOptionNotFoundError();
    }

    const shippingOptionId: string = command.shippingOptionId.toLowerCase();
    const [currency, shippingOptions]: [Currency | null, ShippingOption[]] =
      await Promise.all([
        this.#countryCurrencyFinder.findOne(cart, deadline),
        this.#fulfillmentDirectoryOutputPort.findShippingOptions(
          [shippingOptionId],
          [cart.storeId],
          deadline,
        ),
      ]);

    if (shippingOptions.length === 0) {
      throw new ShippingOptionNotFoundError();
    }

    if (currency === null) {
      throw new CountryNotServedError();
    }

    const [cartShippingOption]: CartShippingOption[] =
      await this.#cartShippingOptionFinder.find(
        cart,
        currency,
        [shippingOptionId],
        deadline,
      );

    if (cartShippingOption === undefined) {
      throw new ShippingOptionNotAvailableError();
    }

    await this.#cartPersistenceOutputPort.addShippingMethod(
      cart,
      {
        id: command.id,
        name: cartShippingOption.name,
        shippingOptionId: cartShippingOption.id,
        shippingProfileId: cartShippingOption.shippingProfileId,
      },
      deadline,
    );
  }
}
