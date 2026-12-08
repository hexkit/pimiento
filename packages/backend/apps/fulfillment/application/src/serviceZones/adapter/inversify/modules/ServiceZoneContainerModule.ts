import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyServiceZoneCommandHandler } from '../../../application/handlers/CreateManyServiceZoneCommandHandler.js';
import { DeleteManyServiceZoneCommandHandler } from '../../../application/handlers/DeleteManyServiceZoneCommandHandler.js';
import { ServiceZoneFindQueryHandler } from '../../../application/handlers/ServiceZoneFindQueryHandler.js';
import { ServiceZoneManagementInputPort } from '../../../application/ports/ServiceZoneManagementInputPort.js';
import { serviceZonePersistenceOutputPortIdentifier } from '../../../application/ports/ServiceZonePersistenceOutputPort.js';
import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';
import { ServiceZonePersistencePrismaAdapter } from '../../prisma/adapters/ServiceZonePersistencePrismaAdapter.js';

export class ServiceZoneContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyServiceZoneCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyServiceZoneCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ServiceZoneFindQueryHandler).toSelf().inSingletonScope();

      options.bind(ServiceZoneManagementInputPort).toSelf().inSingletonScope();

      options.bind(UuidV4Generator).toSelf().inSingletonScope();

      options
        .bind(serviceZonePersistenceOutputPortIdentifier)
        .to(ServiceZonePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
