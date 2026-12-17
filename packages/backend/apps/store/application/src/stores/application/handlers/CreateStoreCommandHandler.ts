import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreService } from '../../domain/services/StoreService.js';
import { CreateStoreCommand } from '../models/CreateStoreCommand.js';
import { StoreInvalidError } from '../models/StoreInvalidError.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../ports/StorePersistenceOutputPort.js';

@CommandHandler({
  command: CreateStoreCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateStoreCommandHandler {
  readonly #storeService: StoreService = new StoreService();
  readonly #storePersistenceOutputPort: StorePersistenceOutputPort;

  constructor(
    @inject(storePersistenceOutputPortIdentifier)
    storePersistenceOutputPort: StorePersistenceOutputPort,
  ) {
    this.#storePersistenceOutputPort = storePersistenceOutputPort;
  }

  public async handle(command: CreateStoreCommand): Promise<void> {
    if (!this.#storeService.isValidName(command.name)) {
      throw new StoreInvalidError();
    }

    await this.#storePersistenceOutputPort.create({
      id: command.id,
      name: command.name,
    });
  }
}
