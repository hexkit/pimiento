import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { MAX_GEO_ZONES_PER_ADDITION } from '../../domain/data/maxGeoZonesPerAddition.js';
import { isValidGeoZoneCode } from '../calculations/isValidGeoZoneCode.js';
import { AddGeoZonesCommand } from '../models/AddGeoZonesCommand.js';
import { InvalidGeoZoneCodeError } from '../models/InvalidGeoZoneCodeError.js';
import { TooManyGeoZonesError } from '../models/TooManyGeoZonesError.js';
import {
  type GeoZonePersistenceOutputPort,
  geoZonePersistenceOutputPortIdentifier,
} from '../ports/GeoZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';

@CommandHandler({
  command: AddGeoZonesCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class AddGeoZonesCommandHandler implements CqrsCommandHandler<AddGeoZonesCommand> {
  readonly #geoZonePersistenceOutputPort: GeoZonePersistenceOutputPort;
  readonly #serviceZoneScopeService: ServiceZoneScopeService;

  constructor(
    @inject(geoZonePersistenceOutputPortIdentifier)
    geoZonePersistenceOutputPort: GeoZonePersistenceOutputPort,
    @inject(ServiceZoneScopeService)
    serviceZoneScopeService: ServiceZoneScopeService,
  ) {
    this.#geoZonePersistenceOutputPort = geoZonePersistenceOutputPort;
    this.#serviceZoneScopeService = serviceZoneScopeService;
  }

  public async handle(command: AddGeoZonesCommand): Promise<void> {
    if (command.geoZones.length > MAX_GEO_ZONES_PER_ADDITION) {
      throw new TooManyGeoZonesError();
    }

    if (!command.geoZones.every(isValidGeoZoneCode)) {
      throw new InvalidGeoZoneCodeError();
    }

    await this.#serviceZoneScopeService.assertFulfillmentSetsOfStore(
      command.storeId,
      [command.fulfillmentSetId],
    );
    await this.#serviceZoneScopeService.assertServiceZonesOfFulfillmentSet(
      command.fulfillmentSetId,
      [command.serviceZoneId],
    );

    if (command.geoZones.length === 0) {
      return;
    }

    await this.#geoZonePersistenceOutputPort.createMany(command);
  }
}
