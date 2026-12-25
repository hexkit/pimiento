import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ProductVariantPersistencePrismaAdapter } from '../../../../productVariants/adapter/prisma/adapters/ProductVariantPersistencePrismaAdapter.js';
import { productVariantPersistenceOutputPortIdentifier } from '../../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { ProductVariantRemovalService } from '../../../../productVariants/application/services/ProductVariantRemovalService.js';
import { productPersistenceOutputPortIdentifier } from '../../../application/ports/ProductPersistenceOutputPort.js';
import { ProductRemovalService } from '../../../application/services/ProductRemovalService.js';
import { ProductPersistencePrismaAdapter } from '../../prisma/adapters/ProductPersistencePrismaAdapter.js';

export class ProductRemovalContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ProductRemovalService).toSelf().inSingletonScope();

      options.bind(ProductVariantRemovalService).toSelf().inSingletonScope();

      options
        .bind(productPersistenceOutputPortIdentifier)
        .to(ProductPersistencePrismaAdapter)
        .inSingletonScope();

      options
        .bind(productVariantPersistenceOutputPortIdentifier)
        .to(ProductVariantPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
