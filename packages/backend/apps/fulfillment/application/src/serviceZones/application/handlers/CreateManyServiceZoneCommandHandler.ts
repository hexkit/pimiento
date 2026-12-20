import {
  CommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { type CreateServiceZoneCommand } from '../models/CreateServiceZoneCommand.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';

@CommandHandler({
  command: CreateManyServiceZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyServiceZoneCommandHandler {
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
  }

  public async handle(command: CreateManyServiceZoneCommand): Promise<void> {
    if (
      command.serviceZones.some(
        (serviceZone: CreateServiceZoneCommand): boolean =>
          !isUuid(serviceZone.fulfillmentSetId),
      )
    ) {
      throw new FulfillmentSetNotFoundError();
    }

    await this.#serviceZonePersistenceOutputPort.createMany(command);
  }
}
