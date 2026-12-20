import 'reflect-metadata';

import { type CommandBus } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { AddUserEntityRefsCommand } from '../models/AddUserEntityRefsCommand.js';
import { RemoveUserEntityRefsCommand } from '../models/RemoveUserEntityRefsCommand.js';

@injectable()
export class UserEntityRefInputPort {
  readonly #commandBus: CommandBus;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
  ) {
    this.#commandBus = commandBus;
  }

  public async addMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new AddUserEntityRefsCommand(ids));
  }

  public async removeMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new RemoveUserEntityRefsCommand(ids));
  }
}
