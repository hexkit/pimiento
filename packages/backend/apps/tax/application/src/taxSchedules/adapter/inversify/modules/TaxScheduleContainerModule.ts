import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { taxSchedulePersistenceOutputPortIdentifier } from '../../../application/ports/TaxSchedulePersistenceOutputPort.js';
import { TaxSchedulePersistencePrismaAdapter } from '../../prisma/adapters/TaxSchedulePersistencePrismaAdapter.js';

export class TaxScheduleContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(taxSchedulePersistenceOutputPortIdentifier)
        .to(TaxSchedulePersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
