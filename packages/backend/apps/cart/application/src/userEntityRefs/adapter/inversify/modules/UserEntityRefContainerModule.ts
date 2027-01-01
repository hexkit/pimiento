import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { AddUserEntityRefsCommandHandler } from '../../../application/handlers/AddUserEntityRefsCommandHandler.js';
import { RemoveUserEntityRefsCommandHandler } from '../../../application/handlers/RemoveUserEntityRefsCommandHandler.js';
import { UserEntityRefInputPort } from '../../../application/ports/UserEntityRefInputPort.js';
import { userEntityRefPersistenceOutputPortIdentifier } from '../../../application/ports/UserEntityRefPersistenceOutputPort.js';
import { UserEntityRefPersistencePrismaAdapter } from '../../prisma/adapters/UserEntityRefPersistencePrismaAdapter.js';

export class UserEntityRefContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(AddUserEntityRefsCommandHandler).toSelf().inSingletonScope();

      options
        .bind(RemoveUserEntityRefsCommandHandler)
        .toSelf()
        .inSingletonScope();

      options.bind(UserEntityRefInputPort).toSelf().inSingletonScope();

      options
        .bind(userEntityRefPersistenceOutputPortIdentifier)
        .to(UserEntityRefPersistencePrismaAdapter)
        .inSingletonScope();
    });
  }
}
