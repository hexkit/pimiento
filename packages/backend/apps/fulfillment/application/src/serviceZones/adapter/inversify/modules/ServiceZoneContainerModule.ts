import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AddGeoZonesCommandHandler } from '../../../application/handlers/AddGeoZonesCommandHandler.js';
import { CreateManyServiceZoneCommandHandler } from '../../../application/handlers/CreateManyServiceZoneCommandHandler.js';
import { DeleteGeoZoneCommandHandler } from '../../../application/handlers/DeleteGeoZoneCommandHandler.js';
import { DeleteManyServiceZoneCommandHandler } from '../../../application/handlers/DeleteManyServiceZoneCommandHandler.js';
import { GeoZoneFindQueryHandler } from '../../../application/handlers/GeoZoneFindQueryHandler.js';
import { GeoZoneSearchQueryHandler } from '../../../application/handlers/GeoZoneSearchQueryHandler.js';
import { ServiceZoneFindQueryHandler } from '../../../application/handlers/ServiceZoneFindQueryHandler.js';
import { ServiceZoneSearchQueryHandler } from '../../../application/handlers/ServiceZoneSearchQueryHandler.js';
import { geoZonePersistenceOutputPortIdentifier } from '../../../application/ports/GeoZonePersistenceOutputPort.js';
import { ServiceZoneManagementInputPort } from '../../../application/ports/ServiceZoneManagementInputPort.js';
import { serviceZonePersistenceOutputPortIdentifier } from '../../../application/ports/ServiceZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../../../application/services/ServiceZoneScopeService.js';
import { GeoZonePersistencePrismaAdapter } from '../../prisma/adapters/GeoZonePersistencePrismaAdapter.js';
import { ServiceZonePersistencePrismaAdapter } from '../../prisma/adapters/ServiceZonePersistencePrismaAdapter.js';

export class ServiceZoneContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AddGeoZonesCommandHandler).toSelf().inSingletonScope();

      options
        .bind(CreateManyServiceZoneCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(DeleteGeoZoneCommandHandler).toSelf().inSingletonScope();

      options
        .bind(DeleteManyServiceZoneCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(GeoZoneFindQueryHandler).toSelf().inSingletonScope();
      options.bind(GeoZoneSearchQueryHandler).toSelf().inSingletonScope();

      options.bind(ServiceZoneFindQueryHandler).toSelf().inSingletonScope();

      options.bind(ServiceZoneSearchQueryHandler).toSelf().inSingletonScope();

      options.bind(ServiceZoneManagementInputPort).toSelf().inSingletonScope();

      options.bind(ServiceZoneScopeService).toSelf().inSingletonScope();

      options
        .bind(geoZonePersistenceOutputPortIdentifier)
        .to(GeoZonePersistencePrismaAdapter)
        .inSingletonScope();

      options
        .bind(serviceZonePersistenceOutputPortIdentifier)
        .to(ServiceZonePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
