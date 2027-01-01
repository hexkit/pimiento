import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { UserEntityRefService } from '../../domain/services/UserEntityRefService.js';
import { AddUserEntityRefsCommand } from '../models/AddUserEntityRefsCommand.js';
import {
  type UserEntityRefPersistenceOutputPort,
  userEntityRefPersistenceOutputPortIdentifier,
} from '../ports/UserEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: AddUserEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddUserEntityRefsCommandHandler implements CqrsCommandHandler<AddUserEntityRefsCommand> {
  readonly #userEntityRefService: UserEntityRefService =
    new UserEntityRefService();
  readonly #userEntityRefPersistenceOutputPort: UserEntityRefPersistenceOutputPort;

  constructor(
    @inject(userEntityRefPersistenceOutputPortIdentifier)
    userEntityRefPersistenceOutputPort: UserEntityRefPersistenceOutputPort,
  ) {
    this.#userEntityRefPersistenceOutputPort =
      userEntityRefPersistenceOutputPort;
  }

  public async handle(command: AddUserEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#userEntityRefService.normalizeIds(command.ids);

    if (ids.length === 0) {
      return;
    }

    await this.#userEntityRefPersistenceOutputPort.add(ids);
  }
}
