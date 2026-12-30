import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { SynchronizeIndexedProductsCommand } from '../models/SynchronizeIndexedProductsCommand.js';
import { IndexedProductSynchronizationService } from '../services/IndexedProductSynchronizationService.js';

@CommandHandler({
  command: SynchronizeIndexedProductsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class SynchronizeIndexedProductsCommandHandler implements CqrsCommandHandler<SynchronizeIndexedProductsCommand> {
  readonly #indexedProductSynchronizationService: IndexedProductSynchronizationService;

  constructor(
    @inject(IndexedProductSynchronizationService)
    indexedProductSynchronizationService: IndexedProductSynchronizationService,
  ) {
    this.#indexedProductSynchronizationService =
      indexedProductSynchronizationService;
  }

  public async handle(
    command: SynchronizeIndexedProductsCommand,
  ): Promise<void> {
    await this.#indexedProductSynchronizationService.synchronizeMany([
      ...new Set(
        command.productIds
          .filter(isUuid)
          .map((productId: string): string => productId.toLowerCase()),
      ),
    ]);
  }
}
