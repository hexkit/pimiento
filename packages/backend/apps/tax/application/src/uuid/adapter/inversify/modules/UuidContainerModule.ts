import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { UuidV4Generator } from '../../../application/services/UuidV4Generator.js';

export class UuidContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UuidV4Generator).toSelf().inSingletonScope();
    });
  }
}
