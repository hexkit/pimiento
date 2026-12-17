import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreService } from '../../domain/services/StoreService.js';
import { StoreInvalidError } from '../models/StoreInvalidError.js';
import { StoreNotFoundError } from '../models/StoreNotFoundError.js';
import { UpdateStoreCommand } from '../models/UpdateStoreCommand.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../ports/StorePersistenceOutputPort.js';

@CommandHandler({
  command: UpdateStoreCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateStoreCommandHandler {
  readonly #storeService: StoreService = new StoreService();
  readonly #storePersistenceOutputPort: StorePersistenceOutputPort;

  constructor(
    @inject(storePersistenceOutputPortIdentifier)
    storePersistenceOutputPort: StorePersistenceOutputPort,
  ) {
    this.#storePersistenceOutputPort = storePersistenceOutputPort;
  }

  public async handle(command: UpdateStoreCommand): Promise<void> {
    const id: string | undefined = this.#storeService.normalizeId(command.id);

    if (id === undefined) {
      throw new StoreNotFoundError();
    }

    if (!this.#storeService.isValidName(command.name)) {
      throw new StoreInvalidError();
    }

    await this.#storePersistenceOutputPort.update({
      id,
      name: command.name,
    });
  }
}
