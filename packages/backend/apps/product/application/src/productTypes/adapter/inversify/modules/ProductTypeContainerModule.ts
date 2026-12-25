import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyProductTypeCommandHandler } from '../../../application/handlers/CreateManyProductTypeCommandHandler.js';
import { DeleteManyProductTypeCommandHandler } from '../../../application/handlers/DeleteManyProductTypeCommandHandler.js';
import { ProductTypeFindQueryHandler } from '../../../application/handlers/ProductTypeFindQueryHandler.js';
import { UpdateProductTypeCommandHandler } from '../../../application/handlers/UpdateProductTypeCommandHandler.js';
import { ProductTypeManagementInputPort } from '../../../application/ports/ProductTypeManagementInputPort.js';
import { productTypePersistenceOutputPortIdentifier } from '../../../application/ports/ProductTypePersistenceOutputPort.js';
import { ProductTypePersistencePrismaAdapter } from '../../prisma/adapters/ProductTypePersistencePrismaAdapter.js';

export class ProductTypeContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyProductTypeCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyProductTypeCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ProductTypeFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdateProductTypeCommandHandler).toSelf().inSingletonScope();

      options.bind(ProductTypeManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(productTypePersistenceOutputPortIdentifier)
        .to(ProductTypePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
