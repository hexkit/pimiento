import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyProductCategoryCommandHandler } from '../../../application/handlers/CreateManyProductCategoryCommandHandler.js';
import { DeleteManyProductCategoryCommandHandler } from '../../../application/handlers/DeleteManyProductCategoryCommandHandler.js';
import { ProductCategoryFindQueryHandler } from '../../../application/handlers/ProductCategoryFindQueryHandler.js';
import { UpdateProductCategoryCommandHandler } from '../../../application/handlers/UpdateProductCategoryCommandHandler.js';
import { ProductCategoryManagementInputPort } from '../../../application/ports/ProductCategoryManagementInputPort.js';
import { productCategoryPersistenceOutputPortIdentifier } from '../../../application/ports/ProductCategoryPersistenceOutputPort.js';
import { EffectiveTaxClassService } from '../../../application/services/EffectiveTaxClassService.js';
import { ProductCategoryPersistencePrismaAdapter } from '../../prisma/adapters/ProductCategoryPersistencePrismaAdapter.js';

export class ProductCategoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyProductCategoryCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyProductCategoryCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(EffectiveTaxClassService).toSelf().inSingletonScope();

      options.bind(ProductCategoryFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateProductCategoryCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ProductCategoryManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(productCategoryPersistenceOutputPortIdentifier)
        .to(ProductCategoryPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
