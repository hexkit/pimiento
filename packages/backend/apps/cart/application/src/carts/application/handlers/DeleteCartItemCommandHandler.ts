import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { CartItemNotFoundError } from '../models/CartItemNotFoundError.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { DeleteCartItemCommand } from '../models/DeleteCartItemCommand.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteCartItemCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteCartItemCommandHandler implements CqrsCommandHandler<DeleteCartItemCommand> {
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: DeleteCartItemCommand): Promise<void> {
    const deadline: Date = buildDeadline();

    if (!isUuid(command.cartId) || !isUuid(command.userId)) {
      throw new CartNotFoundError();
    }

    if (!isUuid(command.id)) {
      throw new CartItemNotFoundError();
    }

    await this.#cartPersistenceOutputPort.deleteItem(command, deadline);
  }
}
