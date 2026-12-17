import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreService } from '../../domain/services/StoreService.js';
import { DeleteStoreCommand } from '../models/DeleteStoreCommand.js';
import { StoreNotFoundError } from '../models/StoreNotFoundError.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../ports/StorePersistenceOutputPort.js';

@CommandHandler({
  command: DeleteStoreCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteStoreCommandHandler {
  readonly #storeService: StoreService = new StoreService();
  readonly #storePersistenceOutputPort: StorePersistenceOutputPort;

  constructor(
    @inject(storePersistenceOutputPortIdentifier)
    storePersistenceOutputPort: StorePersistenceOutputPort,
  ) {
    this.#storePersistenceOutputPort = storePersistenceOutputPort;
  }

  public async handle(command: DeleteStoreCommand): Promise<void> {
    const id: string | undefined = this.#storeService.normalizeId(command.id);

    if (id === undefined) {
      throw new StoreNotFoundError();
    }

    await this.#storePersistenceOutputPort.delete(id);
  }
}
