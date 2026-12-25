import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductRemovalService } from '../../../products/application/services/ProductRemovalService.js';
import { StoreEntityRefService } from '../../domain/services/StoreEntityRefService.js';
import { RemoveStoreEntityRefsCommand } from '../models/RemoveStoreEntityRefsCommand.js';
import {
  type StoreEntityRefPersistenceOutputPort,
  storeEntityRefPersistenceOutputPortIdentifier,
} from '../ports/StoreEntityRefPersistenceOutputPort.js';

@CommandHandler({
  command: RemoveStoreEntityRefsCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class RemoveStoreEntityRefsCommandHandler implements CqrsCommandHandler<RemoveStoreEntityRefsCommand> {
  readonly #storeEntityRefService: StoreEntityRefService =
    new StoreEntityRefService();
  readonly #storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort;
  readonly #productRemovalService: ProductRemovalService;

  constructor(
    @inject(storeEntityRefPersistenceOutputPortIdentifier)
    storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort,
    @inject(ProductRemovalService)
    productRemovalService: ProductRemovalService,
  ) {
    this.#storeEntityRefPersistenceOutputPort =
      storeEntityRefPersistenceOutputPort;
    this.#productRemovalService = productRemovalService;
  }

  public async handle(command: RemoveStoreEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#storeEntityRefService.normalizeIds(command.ids);

    if (ids.length === 0) {
      return;
    }

    await this.#productRemovalService.removeMany({
      storeIds: ids,
    });

    await this.#storeEntityRefPersistenceOutputPort.remove(ids);
  }
}
