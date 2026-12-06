import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { ServiceZoneDbService } from '../../prisma/services/ServiceZoneDbService.js';

export class ServiceZoneContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(ServiceZoneDbService).toSelf().inSingletonScope();
    });
  }
}
