import 'reflect-metadata';

import { type CommandBus } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { AddTaxClassEntityRefsCommand } from '../models/AddTaxClassEntityRefsCommand.js';
import { RemoveTaxClassEntityRefsCommand } from '../models/RemoveTaxClassEntityRefsCommand.js';

@injectable()
export class TaxClassEntityRefInputPort {
  readonly #commandBus: CommandBus;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
  ) {
    this.#commandBus = commandBus;
  }

  public async addMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new AddTaxClassEntityRefsCommand(ids));
  }

  public async removeMany(ids: readonly string[]): Promise<void> {
    await this.#commandBus.send(new RemoveTaxClassEntityRefsCommand(ids));
  }
}
