import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyProductVariantCommandHandler } from '../../../application/handlers/CreateManyProductVariantCommandHandler.js';
import { DeleteManyProductVariantCommandHandler } from '../../../application/handlers/DeleteManyProductVariantCommandHandler.js';
import { ProductVariantFindQueryHandler } from '../../../application/handlers/ProductVariantFindQueryHandler.js';
import { UpdateProductVariantCommandHandler } from '../../../application/handlers/UpdateProductVariantCommandHandler.js';
import { ProductVariantManagementInputPort } from '../../../application/ports/ProductVariantManagementInputPort.js';
import { ProductVariantScopeService } from '../../../application/services/ProductVariantScopeService.js';

export class ProductVariantContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CreateManyProductVariantCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(DeleteManyProductVariantCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(ProductVariantFindQueryHandler).toSelf().inSingletonScope();

      options
        .bind(UpdateProductVariantCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ProductVariantManagementInputPort)
        .toSelf()
        .inSingletonScope();

      options.bind(ProductVariantScopeService).toSelf().inSingletonScope();
    });
  }
}
