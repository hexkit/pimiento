import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyProductTagCommandHandler } from '../../../application/handlers/CreateManyProductTagCommandHandler.js';
import { DeleteManyProductTagCommandHandler } from '../../../application/handlers/DeleteManyProductTagCommandHandler.js';
import { ProductTagFindQueryHandler } from '../../../application/handlers/ProductTagFindQueryHandler.js';
import { UpdateProductTagCommandHandler } from '../../../application/handlers/UpdateProductTagCommandHandler.js';
import { ProductTagManagementInputPort } from '../../../application/ports/ProductTagManagementInputPort.js';
import { productTagPersistenceOutputPortIdentifier } from '../../../application/ports/ProductTagPersistenceOutputPort.js';
import { ProductTagPersistencePrismaAdapter } from '../../prisma/adapters/ProductTagPersistencePrismaAdapter.js';

export class ProductTagContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyProductTagCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyProductTagCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ProductTagFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdateProductTagCommandHandler).toSelf().inSingletonScope();

      options.bind(ProductTagManagementInputPort).toSelf().inSingletonScope();

      options
        .bind(productTagPersistenceOutputPortIdentifier)
        .to(ProductTagPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
