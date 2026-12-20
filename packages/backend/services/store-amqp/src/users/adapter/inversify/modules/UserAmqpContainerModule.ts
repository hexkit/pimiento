import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { UsersCreatedAmqpHandler } from '../../amqp/handlers/UsersCreatedAmqpHandler.js';
import { UsersDeletedAmqpHandler } from '../../amqp/handlers/UsersDeletedAmqpHandler.js';

export class UserAmqpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UsersCreatedAmqpHandler).toSelf().inSingletonScope();

      options.bind(UsersDeletedAmqpHandler).toSelf().inSingletonScope();
    });
  }
}
