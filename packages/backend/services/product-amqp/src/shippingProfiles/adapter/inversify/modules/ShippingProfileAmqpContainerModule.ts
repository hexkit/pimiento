import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ShippingProfilesCreatedAmqpHandler } from '../../amqp/handlers/ShippingProfilesCreatedAmqpHandler.js';
import { ShippingProfilesDeletedAmqpHandler } from '../../amqp/handlers/ShippingProfilesDeletedAmqpHandler.js';

export class ShippingProfileAmqpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(ShippingProfilesCreatedAmqpHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ShippingProfilesDeletedAmqpHandler)
        .toSelf()
        .inSingletonScope();
    });
  }
}
