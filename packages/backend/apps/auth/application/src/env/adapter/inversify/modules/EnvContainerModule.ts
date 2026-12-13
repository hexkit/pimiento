import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { EnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/EnvironmentFromProcessEnvironmentBuilder.js';
import { EnvironmentService } from '../../../application/services/EnvironmentService.js';

export class EnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(EnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options.bind(EnvironmentService).toSelf().inSingletonScope();
    });
  }
}
