import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { CartShippingMethodNotFoundError } from '../models/CartShippingMethodNotFoundError.js';
import { DeleteCartShippingMethodCommand } from '../models/DeleteCartShippingMethodCommand.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteCartShippingMethodCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteCartShippingMethodCommandHandler implements CqrsCommandHandler<DeleteCartShippingMethodCommand> {
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: DeleteCartShippingMethodCommand): Promise<void> {
    const deadline: Date = buildDeadline();

    if (!isUuid(command.cartId) || !isUuid(command.userId)) {
      throw new CartNotFoundError();
    }

    if (!isUuid(command.id)) {
      throw new CartShippingMethodNotFoundError();
    }

    await this.#cartPersistenceOutputPort.deleteShippingMethod(
      command,
      deadline,
    );
  }
}
