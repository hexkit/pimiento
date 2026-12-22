import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidGeoZoneCode } from '../calculations/isValidGeoZoneCode.js';
import { CreateManyServiceZoneCommand } from '../models/CreateManyServiceZoneCommand.js';
import { type CreateServiceZoneCommand } from '../models/CreateServiceZoneCommand.js';
import { InvalidGeoZoneCodeError } from '../models/InvalidGeoZoneCodeError.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';

@CommandHandler({
  command: CreateManyServiceZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class CreateManyServiceZoneCommandHandler implements CqrsCommandHandler<CreateManyServiceZoneCommand> {
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;
  readonly #serviceZoneScopeService: ServiceZoneScopeService;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
    @inject(ServiceZoneScopeService)
    serviceZoneScopeService: ServiceZoneScopeService,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
    this.#serviceZoneScopeService = serviceZoneScopeService;
  }

  public async handle(command: CreateManyServiceZoneCommand): Promise<void> {
    if (command.serviceZones.length === 0) {
      return;
    }

    if (
      !command.serviceZones.every((serviceZone: CreateServiceZoneCommand) =>
        serviceZone.geoZones.every(isValidGeoZoneCode),
      )
    ) {
      throw new InvalidGeoZoneCodeError();
    }

    await this.#serviceZoneScopeService.assertFulfillmentSetsOfStore(
      command.storeId,
      command.serviceZones.map(
        (serviceZone: CreateServiceZoneCommand): string =>
          serviceZone.fulfillmentSetId,
      ),
    );

    await this.#serviceZonePersistenceOutputPort.createMany(command);
  }
}
