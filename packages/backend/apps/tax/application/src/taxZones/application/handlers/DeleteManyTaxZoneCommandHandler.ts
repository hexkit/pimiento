import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type TaxZone } from '../../domain/models/TaxZone.js';
import { DeleteManyTaxZoneCommand } from '../models/DeleteManyTaxZoneCommand.js';
import { TaxZoneFindQuery } from '../models/TaxZoneFindQuery.js';
import { TaxZoneNotFoundError } from '../models/TaxZoneNotFoundError.js';
import {
  type TaxZonePersistenceOutputPort,
  taxZonePersistenceOutputPortIdentifier,
} from '../ports/TaxZonePersistenceOutputPort.js';

@CommandHandler({
  command: DeleteManyTaxZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteManyTaxZoneCommandHandler implements CqrsCommandHandler<DeleteManyTaxZoneCommand> {
  readonly #taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort;

  constructor(
    @inject(taxZonePersistenceOutputPortIdentifier)
    taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort,
  ) {
    this.#taxZonePersistenceOutputPort = taxZonePersistenceOutputPort;
  }

  public async handle(command: DeleteManyTaxZoneCommand): Promise<void> {
    if (command.ids.length === 0) {
      return;
    }

    await this.#assertTaxZonesOfStore(command);

    await this.#taxZonePersistenceOutputPort.deleteMany(command);
  }

  async #assertTaxZonesOfStore(
    command: DeleteManyTaxZoneCommand,
  ): Promise<void> {
    if (!isUuid(command.storeId) || !command.ids.every(isUuid)) {
      throw new TaxZoneNotFoundError();
    }

    const taxZones: TaxZone[] =
      await this.#taxZonePersistenceOutputPort.findMany(
        new TaxZoneFindQuery({
          filters: { ids: command.ids, storeIds: [command.storeId] },
        }),
      );

    if (taxZones.length < countDistinctIds(command.ids)) {
      throw new TaxZoneNotFoundError();
    }
  }
}
