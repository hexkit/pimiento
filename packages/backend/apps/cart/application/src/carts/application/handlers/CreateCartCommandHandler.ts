import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { isIso3166CountryCode } from '@pimiento/backend-iso-3166';
import { inject, injectable } from 'inversify';

import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { UserReferenceResolver } from '../../../userDirectory/application/services/UserReferenceResolver.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CountryNotServedError } from '../models/CountryNotServedError.js';
import { CreateCartCommand } from '../models/CreateCartCommand.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';

@CommandHandler({
  command: CreateCartCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateCartCommandHandler implements CqrsCommandHandler<CreateCartCommand> {
  readonly #storeReferenceResolver: StoreReferenceResolver;
  readonly #userReferenceResolver: UserReferenceResolver;
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
    @inject(UserReferenceResolver)
    userReferenceResolver: UserReferenceResolver,
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#storeReferenceResolver = storeReferenceResolver;
    this.#userReferenceResolver = userReferenceResolver;
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: CreateCartCommand): Promise<void> {
    if (!isIso3166CountryCode(command.countryCode)) {
      throw new CartInvalidError();
    }

    const [resolvedCommand]: CreateCartCommand[] =
      await this.#userReferenceResolver.resolve(
        await this.#storeReferenceResolver.resolve([command], command.deadline),
        command.deadline,
      );

    if (command.currency === null) {
      throw new CountryNotServedError();
    }

    await this.#cartPersistenceOutputPort.create(
      resolvedCommand as CreateCartCommand,
    );
  }
}
