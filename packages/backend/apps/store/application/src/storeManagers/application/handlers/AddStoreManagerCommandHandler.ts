import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import {
  type UserDirectoryOutputPort,
  userDirectoryOutputPortIdentifier,
} from '../../../userDirectory/application/ports/UserDirectoryOutputPort.js';
import {
  type UserEntityRefPersistenceOutputPort,
  userEntityRefPersistenceOutputPortIdentifier,
} from '../../../userEntityRefs/application/ports/UserEntityRefPersistenceOutputPort.js';
import { UserEntityRefService } from '../../../userEntityRefs/domain/services/UserEntityRefService.js';
import { AddStoreManagerCommand } from '../models/AddStoreManagerCommand.js';
import { UserNotFoundError } from '../models/UserNotFoundError.js';
import {
  type StoreManagerPersistenceOutputPort,
  storeManagerPersistenceOutputPortIdentifier,
} from '../ports/StoreManagerPersistenceOutputPort.js';
import { ExistingStoreIdResolver } from '../services/ExistingStoreIdResolver.js';

@CommandHandler({
  command: AddStoreManagerCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddStoreManagerCommandHandler implements CqrsCommandHandler<AddStoreManagerCommand> {
  readonly #userEntityRefService: UserEntityRefService =
    new UserEntityRefService();
  readonly #existingStoreIdResolver: ExistingStoreIdResolver;
  readonly #storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort;
  readonly #userDirectoryOutputPort: UserDirectoryOutputPort;
  readonly #userEntityRefPersistenceOutputPort: UserEntityRefPersistenceOutputPort;

  constructor(
    @inject(ExistingStoreIdResolver)
    existingStoreIdResolver: ExistingStoreIdResolver,
    @inject(storeManagerPersistenceOutputPortIdentifier)
    storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort,
    @inject(userDirectoryOutputPortIdentifier)
    userDirectoryOutputPort: UserDirectoryOutputPort,
    @inject(userEntityRefPersistenceOutputPortIdentifier)
    userEntityRefPersistenceOutputPort: UserEntityRefPersistenceOutputPort,
  ) {
    this.#existingStoreIdResolver = existingStoreIdResolver;
    this.#storeManagerPersistenceOutputPort = storeManagerPersistenceOutputPort;
    this.#userDirectoryOutputPort = userDirectoryOutputPort;
    this.#userEntityRefPersistenceOutputPort =
      userEntityRefPersistenceOutputPort;
  }

  public async handle(command: AddStoreManagerCommand): Promise<void> {
    const storeId: string = await this.#existingStoreIdResolver.resolve(
      command.storeId,
    );
    const userId: string | undefined = this.#userEntityRefService.normalizeId(
      command.userId,
    );

    if (userId === undefined) {
      throw new UserNotFoundError();
    }

    await this.#resolveUserEntityRef(userId);

    await this.#storeManagerPersistenceOutputPort.add({ storeId, userId });
  }

  async #resolveUserEntityRef(userId: string): Promise<void> {
    const referencedId: string | null =
      await this.#userEntityRefPersistenceOutputPort.findOne({
        filters: { ids: [userId] },
      });

    if (referencedId !== null) {
      return;
    }

    const existingIds: string[] =
      await this.#userDirectoryOutputPort.findExisting([userId]);

    if (!existingIds.includes(userId)) {
      throw new UserNotFoundError();
    }

    const addedIds: string[] =
      await this.#userEntityRefPersistenceOutputPort.add([userId]);

    if (!addedIds.includes(userId)) {
      throw new UserNotFoundError();
    }
  }
}
