import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AddCartItemsCommandHandler } from '../../../application/handlers/AddCartItemsCommandHandler.js';
import { AddCartShippingMethodCommandHandler } from '../../../application/handlers/AddCartShippingMethodCommandHandler.js';
import { CartFindQueryHandler } from '../../../application/handlers/CartFindQueryHandler.js';
import { CompleteCartCommandHandler } from '../../../application/handlers/CompleteCartCommandHandler.js';
import { CreateCartCommandHandler } from '../../../application/handlers/CreateCartCommandHandler.js';
import { DeleteCartItemCommandHandler } from '../../../application/handlers/DeleteCartItemCommandHandler.js';
import { DeleteCartShippingMethodCommandHandler } from '../../../application/handlers/DeleteCartShippingMethodCommandHandler.js';
import { UpdateCartCommandHandler } from '../../../application/handlers/UpdateCartCommandHandler.js';
import { UpdateCartItemCommandHandler } from '../../../application/handlers/UpdateCartItemCommandHandler.js';
import { CartManagementInputPort } from '../../../application/ports/CartManagementInputPort.js';
import { cartPersistenceOutputPortIdentifier } from '../../../application/ports/CartPersistenceOutputPort.js';
import { CartResolver } from '../../../application/services/CartResolver.js';
import { OpenCartFinder } from '../../../application/services/OpenCartFinder.js';
import { TaxedCartResolver } from '../../../application/services/TaxedCartResolver.js';
import { CartPersistencePrismaAdapter } from '../../prisma/adapters/CartPersistencePrismaAdapter.js';

export class CartContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AddCartItemsCommandHandler).toSelf().inSingletonScope();
      options
        .bind(AddCartShippingMethodCommandHandler)
        .toSelf()
        .inSingletonScope();
      options.bind(CartFindQueryHandler).toSelf().inSingletonScope();
      options.bind(CompleteCartCommandHandler).toSelf().inSingletonScope();
      options.bind(CreateCartCommandHandler).toSelf().inSingletonScope();
      options.bind(DeleteCartItemCommandHandler).toSelf().inSingletonScope();
      options
        .bind(DeleteCartShippingMethodCommandHandler)
        .toSelf()
        .inSingletonScope();
      options.bind(UpdateCartCommandHandler).toSelf().inSingletonScope();
      options.bind(UpdateCartItemCommandHandler).toSelf().inSingletonScope();
      options.bind(CartManagementInputPort).toSelf().inSingletonScope();
      options.bind(CartResolver).toSelf().inSingletonScope();
      options.bind(OpenCartFinder).toSelf().inSingletonScope();
      options.bind(TaxedCartResolver).toSelf().inSingletonScope();
      options
        .bind(cartPersistenceOutputPortIdentifier)
        .to(CartPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
