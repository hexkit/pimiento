import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { FulfillmentSetGrpcErrorFilter } from '../../grpc/filters/FulfillmentSetGrpcErrorFilter.js';
import { FulfillmentSetGrpcService } from '../../grpc/services/FulfillmentSetGrpcService.js';

export class FulfillmentSetGrpcContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(FulfillmentSetGrpcErrorFilter).toSelf().inSingletonScope();

      options.bind(FulfillmentSetGrpcService).toSelf().inSingletonScope();
    });
  }
}
