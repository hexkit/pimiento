import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { UserService } from '../../domain/services/UserService.js';
import { DeleteManyUsersCommand } from '../models/DeleteManyUsersCommand.js';
import { InvalidUserIdsError } from '../models/InvalidUserIdsError.js';
import {
  type UserEventOutputPort,
  userEventOutputPortIdentifier,
} from '../ports/UserEventOutputPort.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

const MAXIMUM_IDS: number = 50;

@CommandHandler({
  command: DeleteManyUsersCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyUsersCommandHandler implements CqrsCommandHandler<DeleteManyUsersCommand> {
  readonly #userService: UserService = new UserService();
  readonly #userEventOutputPort: UserEventOutputPort;
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(userEventOutputPortIdentifier)
    userEventOutputPort: UserEventOutputPort,
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {
    this.#userEventOutputPort = userEventOutputPort;
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(command: DeleteManyUsersCommand): Promise<void> {
    if (command.ids.length === 0 || command.ids.length > MAXIMUM_IDS) {
      throw new InvalidUserIdsError();
    }

    const ids: string[] = command.ids
      .filter((id: string): boolean => this.#userService.isValidId(id))
      .map((id: string): string => id.toLowerCase());

    if (ids.length === 0) {
      return;
    }

    const removedIds: string[] =
      await this.#userPersistenceOutputPort.deleteMany(ids);

    if (removedIds.length > 0) {
      await this.#userEventOutputPort.publishDeleted(removedIds);
    }
  }
}
