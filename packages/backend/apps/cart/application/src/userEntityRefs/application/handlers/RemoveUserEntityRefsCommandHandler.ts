import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { UserEntityRefService } from '../../domain/services/UserEntityRefService.js';
import { RemoveUserEntityRefsCommand } from '../models/RemoveUserEntityRefsCommand.js';
import {
  type UserEntityRefPersistenceOutputPort,
  userEntityRefPersistenceOutputPortIdentifier,
} from '../ports/UserEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: RemoveUserEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RemoveUserEntityRefsCommandHandler implements CqrsCommandHandler<RemoveUserEntityRefsCommand> {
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

  public async handle(command: RemoveUserEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#userEntityRefService.normalizeIds(command.ids);

    if (ids.length === 0) {
      return;
    }

    await this.#userEntityRefPersistenceOutputPort.remove(ids);
  }
}
