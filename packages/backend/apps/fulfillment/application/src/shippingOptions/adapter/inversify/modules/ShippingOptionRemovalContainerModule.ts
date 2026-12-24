import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { shippingOptionPersistenceOutputPortIdentifier } from '../../../application/ports/ShippingOptionPersistenceOutputPort.js';
import { ShippingOptionRemovalService } from '../../../application/services/ShippingOptionRemovalService.js';
import { ShippingOptionPersistencePrismaAdapter } from '../../prisma/adapters/ShippingOptionPersistencePrismaAdapter.js';

export class ShippingOptionRemovalContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ShippingOptionRemovalService).toSelf().inSingletonScope();

      options
        .bind(shippingOptionPersistenceOutputPortIdentifier)
        .to(ShippingOptionPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
