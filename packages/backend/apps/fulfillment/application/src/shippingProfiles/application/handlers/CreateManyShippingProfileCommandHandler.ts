import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { CreateManyShippingProfileCommand } from '../models/CreateManyShippingProfileCommand.js';
import { type CreateShippingProfileCommand } from '../models/CreateShippingProfileCommand.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../ports/ShippingProfilePersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyShippingProfileCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyShippingProfileCommandHandler implements CqrsCommandHandler<CreateManyShippingProfileCommand> {
  readonly #shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort;
  readonly #storeReferenceResolver: StoreReferenceResolver;

  constructor(
    @inject(shippingProfilePersistenceOutputPortIdentifier)
    shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort,
    @inject(StoreReferenceResolver)
    storeReferenceResolver: StoreReferenceResolver,
  ) {
    this.#shippingProfilePersistenceOutputPort =
      shippingProfilePersistenceOutputPort;
    this.#storeReferenceResolver = storeReferenceResolver;
  }

  public async handle(
    command: CreateManyShippingProfileCommand,
  ): Promise<void> {
    if (command.shippingProfiles.length === 0) {
      return;
    }

    const shippingProfiles: CreateShippingProfileCommand[] =
      await this.#storeReferenceResolver.resolve(command.shippingProfiles);

    await this.#shippingProfilePersistenceOutputPort.createMany(
      new CreateManyShippingProfileCommand(shippingProfiles),
    );
  }
}
