import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { TaxClassesCreatedAmqpHandler } from '../../amqp/handlers/TaxClassesCreatedAmqpHandler.js';
import { TaxClassesDeletedAmqpHandler } from '../../amqp/handlers/TaxClassesDeletedAmqpHandler.js';

export class TaxClassAmqpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(TaxClassesCreatedAmqpHandler).toSelf().inSingletonScope();

      options.bind(TaxClassesDeletedAmqpHandler).toSelf().inSingletonScope();
    });
  }
}
