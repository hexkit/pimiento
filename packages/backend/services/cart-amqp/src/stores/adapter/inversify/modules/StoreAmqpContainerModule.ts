import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { StoresCreatedAmqpHandler } from '../../amqp/handlers/StoresCreatedAmqpHandler.js';
import { StoresDeletedAmqpHandler } from '../../amqp/handlers/StoresDeletedAmqpHandler.js';

export class StoreAmqpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(StoresCreatedAmqpHandler).toSelf().inSingletonScope();

      options.bind(StoresDeletedAmqpHandler).toSelf().inSingletonScope();
    });
  }
}
