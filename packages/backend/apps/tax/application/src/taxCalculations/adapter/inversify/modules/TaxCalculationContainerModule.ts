import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CalculateTaxesQueryHandler } from '../../../application/handlers/CalculateTaxesQueryHandler.js';
import { TaxCalculationInputPort } from '../../../application/ports/TaxCalculationInputPort.js';

export class TaxCalculationContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(CalculateTaxesQueryHandler).toSelf().inSingletonScope();

      options.bind(TaxCalculationInputPort).toSelf().inSingletonScope();
    });
  }
}
