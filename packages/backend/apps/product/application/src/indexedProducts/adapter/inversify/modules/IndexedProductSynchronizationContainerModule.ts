import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { RebuildIndexedProductsCommandHandler } from '../../../application/handlers/RebuildIndexedProductsCommandHandler.js';
import { SynchronizeIndexedProductsCommandHandler } from '../../../application/handlers/SynchronizeIndexedProductsCommandHandler.js';
import { IndexedProductSynchronizationInputPort } from '../../../application/ports/IndexedProductSynchronizationInputPort.js';
import { snapshotVersionOutputPortIdentifier } from '../../../application/ports/SnapshotVersionOutputPort.js';
import { IndexedProductSynchronizationService } from '../../../application/services/IndexedProductSynchronizationService.js';
import { SnapshotVersionPrismaAdapter } from '../../prisma/adapters/SnapshotVersionPrismaAdapter.js';

export class IndexedProductSynchronizationContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(RebuildIndexedProductsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(SynchronizeIndexedProductsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options
        .bind(IndexedProductSynchronizationInputPort)
        .toSelf()
        .inSingletonScope();

      options
        .bind(IndexedProductSynchronizationService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(snapshotVersionOutputPortIdentifier)
        .to(SnapshotVersionPrismaAdapter)
        .inSingletonScope();
    });
  }
}
