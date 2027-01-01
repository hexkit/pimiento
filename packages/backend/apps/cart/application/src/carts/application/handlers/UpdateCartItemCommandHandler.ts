import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidCartItemQuantity } from '../../domain/calculations/isValidCartItemQuantity.js';
import { CartInvalidError } from '../models/CartInvalidError.js';
import { CartItemNotFoundError } from '../models/CartItemNotFoundError.js';
import { CartNotFoundError } from '../models/CartNotFoundError.js';
import { UpdateCartItemCommand } from '../models/UpdateCartItemCommand.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';

@CommandHandler({
  command: UpdateCartItemCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateCartItemCommandHandler implements CqrsCommandHandler<UpdateCartItemCommand> {
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(command: UpdateCartItemCommand): Promise<void> {
    const deadline: Date = buildDeadline();

    if (!isValidCartItemQuantity(command.quantity)) {
      throw new CartInvalidError();
    }

    if (!isUuid(command.cartId) || !isUuid(command.userId)) {
      throw new CartNotFoundError();
    }

    if (!isUuid(command.id)) {
      throw new CartItemNotFoundError();
    }

    await this.#cartPersistenceOutputPort.updateItem(command, deadline);
  }
}
