import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { UserManagementInputPort } from '../../../application/ports/UserManagementInputPort.js';

export class UserManagementContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UserManagementInputPort).toSelf().inSingletonScope();
    });
  }
}
