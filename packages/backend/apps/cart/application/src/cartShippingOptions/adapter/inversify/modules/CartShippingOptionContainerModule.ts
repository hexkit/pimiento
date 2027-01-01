import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CartShippingOptionFindQueryHandler } from '../../../application/handlers/CartShippingOptionFindQueryHandler.js';
import { CartShippingOptionInputPort } from '../../../application/ports/CartShippingOptionInputPort.js';
import { CartShippingOptionFinder } from '../../../application/services/CartShippingOptionFinder.js';

export class CartShippingOptionContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CartShippingOptionFindQueryHandler)
        .toSelf()
        .inSingletonScope();
      options.bind(CartShippingOptionInputPort).toSelf().inSingletonScope();
      options.bind(CartShippingOptionFinder).toSelf().inSingletonScope();
    });
  }
}
