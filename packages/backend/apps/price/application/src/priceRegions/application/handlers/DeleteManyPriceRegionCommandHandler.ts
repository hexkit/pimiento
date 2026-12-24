import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { DeleteManyPriceRegionCommand } from '../models/DeleteManyPriceRegionCommand.js';
import { PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { PriceRegionNotFoundError } from '../models/PriceRegionNotFoundError.js';
import {
  type PriceRegionPersistenceOutputPort,
  priceRegionPersistenceOutputPortIdentifier,
} from '../ports/PriceRegionPersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyPriceRegionCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyPriceRegionCommandHandler implements CqrsCommandHandler<DeleteManyPriceRegionCommand> {
  readonly #priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort;

  constructor(
    @inject(priceRegionPersistenceOutputPortIdentifier)
    priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort,
  ) {
    this.#priceRegionPersistenceOutputPort = priceRegionPersistenceOutputPort;
  }

  public async handle(command: DeleteManyPriceRegionCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertPriceRegionsOfStore(command);

    await this.#priceRegionPersistenceOutputPort.deleteMany(command);
  }

  async #assertPriceRegionsOfStore(
    command: DeleteManyPriceRegionCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new PriceRegionNotFoundError();
    }

    const priceRegions: PriceRegion[] =
      await this.#priceRegionPersistenceOutputPort.findMany(
        new PriceRegionFindQuery({
          filters: {
            ids: command.ids,
            storeIds: [command.storeId],
          },
        }),
      );

    if (priceRegions.length < countDistinctIds(command.ids)) {
      throw new PriceRegionNotFoundError();
    }
  }
}
