import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { ShippingProfileNotFoundError } from '../models/ShippingProfileNotFoundError.js';
import { UpdateShippingProfileCommand } from '../models/UpdateShippingProfileCommand.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../ports/ShippingProfilePersistenceOutputPort.js';

@CommandHandler({
  command: UpdateShippingProfileCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateShippingProfileCommandHandler implements CqrsCommandHandler<UpdateShippingProfileCommand> {
  readonly #shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort;

  constructor(
    @inject(shippingProfilePersistenceOutputPortIdentifier)
    shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort,
  ) {
    this.#shippingProfilePersistenceOutputPort =
      shippingProfilePersistenceOutputPort;
  }

  public async handle(command: UpdateShippingProfileCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new ShippingProfileNotFoundError();
    }

    await this.#shippingProfilePersistenceOutputPort.update(command);
  }
}
