import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CreateManyProductCommandHandler } from '../../../application/handlers/CreateManyProductCommandHandler.js';
import { DeleteManyProductCommandHandler } from '../../../application/handlers/DeleteManyProductCommandHandler.js';
import { ProductFindQueryHandler } from '../../../application/handlers/ProductFindQueryHandler.js';
import { UpdateProductCommandHandler } from '../../../application/handlers/UpdateProductCommandHandler.js';
import { ProductManagementInputPort } from '../../../application/ports/ProductManagementInputPort.js';
import { ProductRelationService } from '../../../application/services/ProductRelationService.js';

export class ProductContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CreateManyProductCommandHandler).toSelf().inSingletonScope();

      options.bind(DeleteManyProductCommandHandler).toSelf().inSingletonScope();

      options.bind(ProductFindQueryHandler).toSelf().inSingletonScope();

      options.bind(UpdateProductCommandHandler).toSelf().inSingletonScope();

      options.bind(ProductManagementInputPort).toSelf().inSingletonScope();

      options.bind(ProductRelationService).toSelf().inSingletonScope();
    });
  }
}
