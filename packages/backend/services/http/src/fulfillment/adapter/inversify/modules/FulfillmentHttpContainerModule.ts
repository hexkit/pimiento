import { credentials } from '@grpc/grpc-js';
import {
  FulfillmentSetServiceClient,
  ServiceZoneServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { FulfillmentSetHttpController } from '../../http/controllers/FulfillmentSetHttpController.js';
import { GeoZoneHttpController } from '../../http/controllers/GeoZoneHttpController.js';
import { ServiceZoneHttpController } from '../../http/controllers/ServiceZoneHttpController.js';

export class FulfillmentHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(FulfillmentSetServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): FulfillmentSetServiceClient =>
            new FulfillmentSetServiceClient(
              httpEnvironmentService.get().fulfillmentGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(ServiceZoneServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): ServiceZoneServiceClient =>
            new ServiceZoneServiceClient(
              httpEnvironmentService.get().fulfillmentGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options.bind(FulfillmentSetHttpController).toSelf().inSingletonScope();
      options.bind(GeoZoneHttpController).toSelf().inSingletonScope();
      options.bind(ServiceZoneHttpController).toSelf().inSingletonScope();
    });
  }
}
