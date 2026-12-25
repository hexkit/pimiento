import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AddShippingProfileEntityRefsCommandHandler } from '../../../application/handlers/AddShippingProfileEntityRefsCommandHandler.js';
import { RemoveShippingProfileEntityRefsCommandHandler } from '../../../application/handlers/RemoveShippingProfileEntityRefsCommandHandler.js';
import { ShippingProfileEntityRefInputPort } from '../../../application/ports/ShippingProfileEntityRefInputPort.js';
import { shippingProfileEntityRefPersistenceOutputPortIdentifier } from '../../../application/ports/ShippingProfileEntityRefPersistenceOutputPort.js';
import { ShippingProfileEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/ShippingProfileEntityRefPersistencePrismaAdapter.js';

export class ShippingProfileEntityRefContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(AddShippingProfileEntityRefsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(RemoveShippingProfileEntityRefsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ShippingProfileEntityRefInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(shippingProfileEntityRefPersistenceOutputPortIdentifier)
        .to(ShippingProfileEntityRefPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
