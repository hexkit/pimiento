import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { shippingProfileEventOutputPortIdentifier } from '../../../application/ports/ShippingProfileEventOutputPort.js';
import { shippingProfilePersistenceOutputPortIdentifier } from '../../../application/ports/ShippingProfilePersistenceOutputPort.js';
import { ShippingProfileEventCqrsAdapter } from '../../cqrs/adapters/ShippingProfileEventCqrsAdapter.js';
import { ShippingProfilePersistencePrismaAdapter } from '../../prisma/adapters/ShippingProfilePersistencePrismaAdapter.js';

export class ShippingProfileRemovalContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(shippingProfileEventOutputPortIdentifier)
        .to(ShippingProfileEventCqrsAdapter)
        .inSingletonScope();

      options
        .bind(shippingProfilePersistenceOutputPortIdentifier)
        .to(ShippingProfilePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
