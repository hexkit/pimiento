import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyProductOptionCommandHandler } from '../../../application/handlers/CreateManyProductOptionCommandHandler.js';
import { DeleteManyProductOptionCommandHandler } from '../../../application/handlers/DeleteManyProductOptionCommandHandler.js';
import { ProductOptionFindQueryHandler } from '../../../application/handlers/ProductOptionFindQueryHandler.js';
import { UpdateProductOptionCommandHandler } from '../../../application/handlers/UpdateProductOptionCommandHandler.js';
import { ProductOptionManagementInputPort } from '../../../application/ports/ProductOptionManagementInputPort.js';
import { productOptionPersistenceOutputPortIdentifier } from '../../../application/ports/ProductOptionPersistenceOutputPort.js';
import { ProductOptionPersistencePrismaAdapter } from '../../prisma/adapters/ProductOptionPersistencePrismaAdapter.js';

export class ProductOptionContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyProductOptionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyProductOptionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ProductOptionFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateProductOptionCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ProductOptionManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(productOptionPersistenceOutputPortIdentifier)
        .to(ProductOptionPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
