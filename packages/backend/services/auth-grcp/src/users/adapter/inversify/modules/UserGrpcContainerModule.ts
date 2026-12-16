import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { UserGrpcErrorFilter } from '../../grpc/filters/UserGrpcErrorFilter.js';
import { UserGrpcService } from '../../grpc/services/UserGrpcService.js';
import { UserSelfServiceGrpcService } from '../../grpc/services/UserSelfServiceGrpcService.js';

export class UserGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(UserGrpcErrorFilter).toSelf().inSingletonScope();

      options.bind(UserGrpcService).toSelf().inSingletonScope();

      options.bind(UserSelfServiceGrpcService).toSelf().inSingletonScope();
    });
  }
}
