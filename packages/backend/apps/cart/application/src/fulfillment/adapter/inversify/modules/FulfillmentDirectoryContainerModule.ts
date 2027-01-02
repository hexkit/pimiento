import { credentials } from '@grpc/grpc-js';
import {
  ServiceZoneServiceClient,
  ShippingOptionServiceClient,
  StockLocationServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { fulfillmentDirectoryOutputPortIdentifier } from '../../../application/ports/FulfillmentDirectoryOutputPort.js';
import { FulfillmentDirectoryEnvironmentService } from '../../../application/services/FulfillmentDirectoryEnvironmentService.js';
import { FulfillmentDirectoryGrpcAdapter } from '../../grpc/adapters/FulfillmentDirectoryGrpcAdapter.js';

export class FulfillmentDirectoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(FulfillmentDirectoryEnvironmentService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ServiceZoneServiceClient)
        .toResolvedValue(
          (
            fulfillmentDirectoryEnvironmentService: FulfillmentDirectoryEnvironmentService,
          ): ServiceZoneServiceClient =>
            new ServiceZoneServiceClient(
              fulfillmentDirectoryEnvironmentService.get()
                .fulfillmentGrpcAddress,
              credentials.createInsecure(),
            ),
          [FulfillmentDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (serviceZoneServiceClient: ServiceZoneServiceClient): void => {
            serviceZoneServiceClient.close();
          },
        );

      options
        .bind(ShippingOptionServiceClient)
        .toResolvedValue(
          (
            fulfillmentDirectoryEnvironmentService: FulfillmentDirectoryEnvironmentService,
          ): ShippingOptionServiceClient =>
            new ShippingOptionServiceClient(
              fulfillmentDirectoryEnvironmentService.get()
                .fulfillmentGrpcAddress,
              credentials.createInsecure(),
            ),
          [FulfillmentDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (shippingOptionServiceClient: ShippingOptionServiceClient): void => {
            shippingOptionServiceClient.close();
          },
        );

      options
        .bind(StockLocationServiceClient)
        .toResolvedValue(
          (
            fulfillmentDirectoryEnvironmentService: FulfillmentDirectoryEnvironmentService,
          ): StockLocationServiceClient =>
            new StockLocationServiceClient(
              fulfillmentDirectoryEnvironmentService.get()
                .fulfillmentGrpcAddress,
              credentials.createInsecure(),
            ),
          [FulfillmentDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (stockLocationServiceClient: StockLocationServiceClient): void => {
            stockLocationServiceClient.close();
          },
        );

      options
        .bind(fulfillmentDirectoryOutputPortIdentifier)
        .to(FulfillmentDirectoryGrpcAdapter)
        .inSingletonScope();
    });
  }
}
