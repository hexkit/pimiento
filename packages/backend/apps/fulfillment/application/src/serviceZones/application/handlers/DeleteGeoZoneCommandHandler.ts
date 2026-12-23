import {
  CommandHandler,
  type CqrsCommandHandler,
  SyncTransportDeclaration,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type GeoZone } from '../../domain/models/GeoZone.js';
import { DeleteGeoZoneCommand } from '../models/DeleteGeoZoneCommand.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import { GeoZoneNotFoundError } from '../models/GeoZoneNotFoundError.js';
import {
  type GeoZonePersistenceOutputPort,
  geoZonePersistenceOutputPortIdentifier,
} from '../ports/GeoZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';

@CommandHandler({
  command: DeleteGeoZoneCommand,
  transports: [new SyncTransportDeclaration()],
})
@injectable()
export class DeleteGeoZoneCommandHandler implements CqrsCommandHandler<DeleteGeoZoneCommand> {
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

  public async handle(command: DeleteGeoZoneCommand): Promise<void> {
    await this.#serviceZoneScopeService.assertFulfillmentSetsOfStore(
      command.storeId,
      [command.fulfillmentSetId],
    );
    await this.#serviceZoneScopeService.assertServiceZonesOfFulfillmentSet(
      command.fulfillmentSetId,
      [command.serviceZoneId],
    );

    if (!isUuid(command.id)) {
      throw new GeoZoneNotFoundError();
    }

    const geoZone: GeoZone | null =
      await this.#geoZonePersistenceOutputPort.findOne(
        new GeoZoneFindQuery({
          filters: {
            ids: [command.id],
            serviceZoneIds: [command.serviceZoneId],
          },
        }),
      );

    if (geoZone === null) {
      throw new GeoZoneNotFoundError();
    }

    await this.#geoZonePersistenceOutputPort.delete(command);
  }
}
