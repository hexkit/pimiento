import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductsChangedAmqpHandler } from '../../amqp/handlers/ProductsChangedAmqpHandler.js';

export class ProductAmqpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductsChangedAmqpHandler).toSelf().inSingletonScope();
    });
  }
}
