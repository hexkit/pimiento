import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreService } from '../../domain/services/StoreService.js';
import { DeleteStoreCommand } from '../models/DeleteStoreCommand.js';
import { StoreNotFoundError } from '../models/StoreNotFoundError.js';
import {
  type StoreEventOutputPort,
  storeEventOutputPortIdentifier,
} from '../ports/StoreEventOutputPort.js';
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
  readonly #storeEventOutputPort: StoreEventOutputPort;
  readonly #storePersistenceOutputPort: StorePersistenceOutputPort;

  constructor(
    @inject(storeEventOutputPortIdentifier)
    storeEventOutputPort: StoreEventOutputPort,
    @inject(storePersistenceOutputPortIdentifier)
    storePersistenceOutputPort: StorePersistenceOutputPort,
  ) {
    this.#storeEventOutputPort = storeEventOutputPort;
    this.#storePersistenceOutputPort = storePersistenceOutputPort;
  }

  public async handle(command: DeleteStoreCommand): Promise<void> {
    const id: string | undefined = this.#storeService.normalizeId(command.id);

    if (id === undefined) {
      throw new StoreNotFoundError();
    }

    await this.#storePersistenceOutputPort.delete(id);

    await this.#storeEventOutputPort.publishDeleted([id]);
  }
}
