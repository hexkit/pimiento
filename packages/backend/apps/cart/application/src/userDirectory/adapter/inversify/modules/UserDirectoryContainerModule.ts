import { credentials } from '@grpc/grpc-js';
import { UserServiceClient } from '@pimiento/backend-auth-user-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { userDirectoryOutputPortIdentifier } from '../../../application/ports/UserDirectoryOutputPort.js';
import { UserDirectoryEnvironmentService } from '../../../application/services/UserDirectoryEnvironmentService.js';
import { UserReferenceResolver } from '../../../application/services/UserReferenceResolver.js';
import { UserDirectoryGrpcAdapter } from '../../grpc/adapters/UserDirectoryGrpcAdapter.js';

export class UserDirectoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UserDirectoryEnvironmentService).toSelf().inSingletonScope();

      options
        .bind(UserServiceClient)
        .toResolvedValue(
          (
            userDirectoryEnvironmentService: UserDirectoryEnvironmentService,
          ): UserServiceClient =>
            new UserServiceClient(
              userDirectoryEnvironmentService.get().authGrpcAddress,
              credentials.createInsecure(),
            ),
          [UserDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((userServiceClient: UserServiceClient): void => {
          userServiceClient.close();
        });

      options
        .bind(userDirectoryOutputPortIdentifier)
        .to(UserDirectoryGrpcAdapter)
        .inSingletonScope();

      options.bind(UserReferenceResolver).toSelf().inSingletonScope();
    });
  }
}
