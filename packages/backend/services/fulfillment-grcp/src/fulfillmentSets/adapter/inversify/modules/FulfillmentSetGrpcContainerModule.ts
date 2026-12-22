import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { FulfillmentGrpcErrorFilter } from '../../grpc/filters/FulfillmentGrpcErrorFilter.js';
import { FulfillmentSetGrpcService } from '../../grpc/services/FulfillmentSetGrpcService.js';

export class FulfillmentSetGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(FulfillmentGrpcErrorFilter).toSelf().inSingletonScope();

      options.bind(FulfillmentSetGrpcService).toSelf().inSingletonScope();
    });
  }
}
