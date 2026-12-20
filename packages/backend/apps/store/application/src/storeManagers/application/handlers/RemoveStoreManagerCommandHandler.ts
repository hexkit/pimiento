import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { UserEntityRefService } from '../../../userEntityRefs/domain/services/UserEntityRefService.js';
import { RemoveStoreManagerCommand } from '../models/RemoveStoreManagerCommand.js';
import {
  type StoreManagerPersistenceOutputPort,
  storeManagerPersistenceOutputPortIdentifier,
} from '../ports/StoreManagerPersistenceOutputPort.js';
import { ExistingStoreIdResolver } from '../services/ExistingStoreIdResolver.js';

@CommandHandler({
  command: RemoveStoreManagerCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RemoveStoreManagerCommandHandler implements CqrsCommandHandler<RemoveStoreManagerCommand> {
  readonly #userEntityRefService: UserEntityRefService =
    new UserEntityRefService();
  readonly #existingStoreIdResolver: ExistingStoreIdResolver;
  readonly #storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort;

  constructor(
    @inject(ExistingStoreIdResolver)
    existingStoreIdResolver: ExistingStoreIdResolver,
    @inject(storeManagerPersistenceOutputPortIdentifier)
    storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort,
  ) {
    this.#existingStoreIdResolver = existingStoreIdResolver;
    this.#storeManagerPersistenceOutputPort = storeManagerPersistenceOutputPort;
  }

  public async handle(command: RemoveStoreManagerCommand): Promise<void> {
    const storeId: string = await this.#existingStoreIdResolver.resolve(
      command.storeId,
    );
    const userId: string | undefined = this.#userEntityRefService.normalizeId(
      command.userId,
    );

    if (userId === undefined) {
      return;
    }

    await this.#storeManagerPersistenceOutputPort.remove({ storeId, userId });
  }
}
