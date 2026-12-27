import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreEntityRefService } from '../../domain/services/StoreEntityRefService.js';
import { AddStoreEntityRefsCommand } from '../models/AddStoreEntityRefsCommand.js';
import {
  type StoreEntityRefPersistenceOutputPort,
  storeEntityRefPersistenceOutputPortIdentifier,
} from '../ports/StoreEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: AddStoreEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddStoreEntityRefsCommandHandler implements CqrsCommandHandler<AddStoreEntityRefsCommand> {
  readonly #storeEntityRefService: StoreEntityRefService =
    new StoreEntityRefService();
  readonly #storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort;

  constructor(
    @inject(storeEntityRefPersistenceOutputPortIdentifier)
    storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort,
  ) {
    this.#storeEntityRefPersistenceOutputPort =
      storeEntityRefPersistenceOutputPort;
  }

  public async handle(command: AddStoreEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#storeEntityRefService.normalizeIds(command.ids);

    if (ids.length === 0) {
      return;
    }

    await this.#storeEntityRefPersistenceOutputPort.add(ids);
  }
}
