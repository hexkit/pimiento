import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { isIso3166CountryCode } from '@pimiento/backend-iso-3166';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { isValidCartAddress } from '../../domain/calculations/isValidCartAddress.js';
import { type Cart } from '../../domain/models/Cart.js';
import { type CartAddress } from '../../domain/models/CartAddress.js';
import { CartCountryMismatchError } from '../models/CartCountryMismatchError.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { UpdateCartCommand } from '../models/UpdateCartCommand.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';
import { OpenCartFinder } from '../services/OpenCartFinder.js';

@CommandHandler({
  command: UpdateCartCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateCartCommandHandler implements CqrsCommandHandler<UpdateCartCommand> {
  readonly #countryCurrencyFinder: CountryCurrencyFinder;
  readonly #openCartFinder: OpenCartFinder;
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(CountryCurrencyFinder)
    countryCurrencyFinder: CountryCurrencyFinder,
    @inject(OpenCartFinder)
    openCartFinder: OpenCartFinder,
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#countryCurrencyFinder = countryCurrencyFinder;
    this.#openCartFinder = openCartFinder;
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: UpdateCartCommand): Promise<void> {
    const deadline: Date = buildDeadline();

    if (!this.#isValid(command)) {
      throw new CartInvalidError();
    }

    const cart: Cart = await this.#openCartFinder.findOrThrow(command);
    const countryCode: string = command.countryCode ?? cart.countryCode;
    const shippingAddress: CartAddress | null =
      command.shippingAddress === undefined
        ? cart.shippingAddress
        : command.shippingAddress;

    if (
      shippingAddress !== null &&
      shippingAddress.countryCode !== countryCode
    ) {
      throw new CartCountryMismatchError();
    }

    if (
      countryCode !== cart.countryCode &&
      (await this.#countryCurrencyFinder.findOne(
        { countryCode, storeId: cart.storeId },
        deadline,
      )) === null
    ) {
      throw new CountryNotServedError();
    }

    await this.#cartPersistenceOutputPort.update(cart, command, deadline);
  }

  #isValid(command: UpdateCartCommand): boolean {
    return (
      (command.countryCode === undefined ||
        isIso3166CountryCode(command.countryCode)) &&
      this.#isUnsetOrValid(command.billingAddress) &&
      this.#isUnsetOrValid(command.shippingAddress)
    );
  }

  #isUnsetOrValid(address: CartAddress | null | undefined): boolean {
    return (
      address === undefined || address === null || isValidCartAddress(address)
    );
  }
}
