import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { StoreHttpController } from '../../http/controllers/StoreHttpController.js';

export class StoreHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(StoreHttpController).toSelf().inSingletonScope();
    });
  }
}
