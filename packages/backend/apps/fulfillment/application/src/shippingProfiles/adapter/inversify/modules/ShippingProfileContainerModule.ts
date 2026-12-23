import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyShippingProfileCommandHandler } from '../../../application/handlers/CreateManyShippingProfileCommandHandler.js';
import { DeleteManyShippingProfileCommandHandler } from '../../../application/handlers/DeleteManyShippingProfileCommandHandler.js';
import { ShippingProfileFindQueryHandler } from '../../../application/handlers/ShippingProfileFindQueryHandler.js';
import { UpdateShippingProfileCommandHandler } from '../../../application/handlers/UpdateShippingProfileCommandHandler.js';
import { ShippingProfileManagementInputPort } from '../../../application/ports/ShippingProfileManagementInputPort.js';
import { shippingProfilePersistenceOutputPortIdentifier } from '../../../application/ports/ShippingProfilePersistenceOutputPort.js';
import { ShippingProfilePersistencePrismaAdapter } from '../../prisma/adapters/ShippingProfilePersistencePrismaAdapter.js';

export class ShippingProfileContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyShippingProfileCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyShippingProfileCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ShippingProfileFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateShippingProfileCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ShippingProfileManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(shippingProfilePersistenceOutputPortIdentifier)
        .to(ShippingProfilePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
