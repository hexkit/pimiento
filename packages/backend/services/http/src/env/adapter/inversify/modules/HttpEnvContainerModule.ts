import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentFromProcessEnvironmentBuilder } from '../../../application/builders/HttpEnvironmentFromProcessEnvironmentBuilder.js';
import { HttpEnvironmentService } from '../../../application/services/HttpEnvironmentService.js';

export class HttpEnvContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(HttpEnvironmentFromProcessEnvironmentBuilder)
        .toSelf()
        .inSingletonScope();

      options.bind(HttpEnvironmentService).toSelf().inSingletonScope();
    });
  }
}
