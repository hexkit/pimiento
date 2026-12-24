import 'reflect-metadata';

import { type CommandBus } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { AddStoreEntityRefsCommand } from '../models/AddStoreEntityRefsCommand.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';

@injectable()
export class StoreEntityRefInputPort {
  readonly #commandBus: CommandBus;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
  ) {
    this.#commandBus = commandBus;
  }

  public async addMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new AddStoreEntityRefsCommand(ids));
  }

  public async removeMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new RemoveStoreEntityRefsCommand(ids));
  }
}
