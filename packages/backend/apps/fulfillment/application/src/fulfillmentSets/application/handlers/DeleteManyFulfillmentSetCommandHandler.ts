import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ShippingOptionRemovalService } from '../../../shippingOptions/application/services/ShippingOptionRemovalService.js';
import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { DeleteManyFulfillmentSetCommand } from '../models/DeleteManyFulfillmentSetCommand.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../models/FulfillmentSetNotFoundError.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyFulfillmentSetCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyFulfillmentSetCommandHandler implements CqrsCommandHandler<DeleteManyFulfillmentSetCommand> {
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;
  readonly #shippingOptionRemovalService: ShippingOptionRemovalService;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
    @inject(ShippingOptionRemovalService)
    shippingOptionRemovalService: ShippingOptionRemovalService,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
    this.#shippingOptionRemovalService = shippingOptionRemovalService;
  }

  public async handle(command: DeleteManyFulfillmentSetCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertFulfillmentSetsOfStore(command);

    await this.#shippingOptionRemovalService.removeMany({
      fulfillmentSetIds: command.ids,
    });

    await this.#fulfillmentSetPersistenceOutputPort.deleteMany(command);
  }

  async #assertFulfillmentSetsOfStore(
    command: DeleteManyFulfillmentSetCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new FulfillmentSetNotFoundError();
    }

    const fulfillmentSets: FulfillmentSet[] =
      await this.#fulfillmentSetPersistenceOutputPort.findMany(
        new FulfillmentSetFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
          },
        }),
      );

    if (fulfillmentSets.length < countDistinctIds(command.ids)) {
      throw new FulfillmentSetNotFoundError();
    }
  }
}
