import 'reflect-metadata';

import { type CommandBus } from '@inversifyjs/framework-cqrs';
import { commandBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { RebuildIndexedProductsCommand } from '../models/RebuildIndexedProductsCommand.js';
import { SynchronizeIndexedProductsCommand } from '../models/SynchronizeIndexedProductsCommand.js';

@injectable()
export class IndexedProductSynchronizationInputPort {
  readonly #commandBus: CommandBus;

  constructor(
    @inject(commandBusIdentifier)
    commandBus: CommandBus,
  ) {
    this.#commandBus = commandBus;
  }

  public async rebuild(): Promise<void> {
    await this.#commandBus.send(new RebuildIndexedProductsCommand());
  }

  public async synchronizeMany(productIds: readonly string[]): Promise<void> {
    await this.#commandBus.send(
      new SynchronizeIndexedProductsCommand(productIds),
    );
  }
}
