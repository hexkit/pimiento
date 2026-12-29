import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { taxClassEventOutputPortIdentifier } from '../../../application/ports/TaxClassEventOutputPort.js';
import { taxClassPersistenceOutputPortIdentifier } from '../../../application/ports/TaxClassPersistenceOutputPort.js';
import { TaxClassEventCqrsAdapter } from '../../cqrs/adapters/TaxClassEventCqrsAdapter.js';
import { TaxClassPersistencePrismaAdapter } from '../../prisma/adapters/TaxClassPersistencePrismaAdapter.js';

export class TaxClassRemovalContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(taxClassEventOutputPortIdentifier)
        .to(TaxClassEventCqrsAdapter)
        .inSingletonScope();

      options
        .bind(taxClassPersistenceOutputPortIdentifier)
        .to(TaxClassPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
