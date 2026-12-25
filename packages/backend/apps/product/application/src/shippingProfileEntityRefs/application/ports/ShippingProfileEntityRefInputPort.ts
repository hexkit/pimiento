import 'reflect-metadata';

import { type CommandBus } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { AddShippingProfileEntityRefsCommand } from '../models/AddShippingProfileEntityRefsCommand.js';
import { RemoveShippingProfileEntityRefsCommand } from '../models/RemoveShippingProfileEntityRefsCommand.js';

@injectable()
export class ShippingProfileEntityRefInputPort {
  readonly #commandBus: CommandBus;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
  ) {
    this.#commandBus = commandBus;
  }

  public async addMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new AddShippingProfileEntityRefsCommand(ids));
  }

  public async removeMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(
      new RemoveShippingProfileEntityRefsCommand(ids),
    );
  }
}
