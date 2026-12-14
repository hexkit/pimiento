import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { UserSelfServiceInputPort } from '../../../application/ports/UserSelfServiceInputPort.js';

export class UserSelfServiceContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UserSelfServiceInputPort).toSelf().inSingletonScope();
    });
  }
}
