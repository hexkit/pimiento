import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidName } from '../../../fields/domain/calculations/isValidName.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { isValidTaxZoneAreas } from '../../domain/calculations/isValidTaxZoneAreas.js';
import { TaxZoneInvalidError } from '../models/TaxZoneInvalidError.js';
import { TaxZoneNotFoundError } from '../models/TaxZoneNotFoundError.js';
import { UpdateTaxZoneCommand } from '../models/UpdateTaxZoneCommand.js';
import {
  type TaxZonePersistenceOutputPort,
  taxZonePersistenceOutputPortIdentifier,
} from '../ports/TaxZonePersistenceOutputPort.js';

@CommandHandler({
  command: UpdateTaxZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class UpdateTaxZoneCommandHandler implements CqrsCommandHandler<UpdateTaxZoneCommand> {
  readonly #taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort;

  constructor(
    @inject(taxZonePersistenceOutputPortIdentifier)
    taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort,
  ) {
    this.#taxZonePersistenceOutputPort = taxZonePersistenceOutputPort;
  }

  public async handle(command: UpdateTaxZoneCommand): Promise<void> {
    if (!isUuid(command.id) || !isUuid(command.storeId)) {
      throw new TaxZoneNotFoundError();
    }

    if (
      (command.name !== undefined && !isValidName(command.name)) ||
      (command.areas !== undefined && !isValidTaxZoneAreas(command.areas))
    ) {
      throw new TaxZoneInvalidError();
    }

    await this.#taxZonePersistenceOutputPort.update(command);
  }
}
