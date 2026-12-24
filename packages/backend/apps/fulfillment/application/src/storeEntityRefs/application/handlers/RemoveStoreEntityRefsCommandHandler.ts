import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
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
  readonly #shippingOptionRemovalService: ShippingOptionRemovalService;

  constructor(
    @inject(storeEntityRefPersistenceOutputPortIdentifier)
    storeEntityRefPersistenceOutputPort: StoreEntityRefPersistenceOutputPort,
    @inject(ShippingOptionRemovalService)
    shippingOptionRemovalService: ShippingOptionRemovalService,
  ) {
    this.#storeEntityRefPersistenceOutputPort =
      storeEntityRefPersistenceOutputPort;
    this.#shippingOptionRemovalService = shippingOptionRemovalService;
  }

  public async handle(command: RemoveStoreEntityRefsCommand): Promise<void> {
    const ids: string[] = this.#storeEntityRefService.normalizeIds(command.ids);

    if (ids.length === 0) {
      return;
    }

    await this.#shippingOptionRemovalService.removeMany({
      storeIds: ids,
    });

    await this.#storeEntityRefPersistenceOutputPort.remove(ids);
  }
}
