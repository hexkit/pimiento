import { credentials } from '@grpc/grpc-js';
import {
  AccessTokenServiceClient,
  UserServiceClient,
  UserSelfServiceClient,
} from '@pimiento/backend-auth-user-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';

export class AuthGrpcClientContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(AccessTokenServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): AccessTokenServiceClient =>
            new AccessTokenServiceClient(
              httpEnvironmentService.get().authGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(UserServiceClient)
        .toResolvedValue(
          (httpEnvironmentService: HttpEnvironmentService): UserServiceClient =>
            new UserServiceClient(
              httpEnvironmentService.get().authGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(UserSelfServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): UserSelfServiceClient =>
            new UserSelfServiceClient(
              httpEnvironmentService.get().authGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();
    });
  }
}
