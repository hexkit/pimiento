import { credentials } from '@grpc/grpc-js';
import { ShippingProfileServiceClient } from '@pimiento/backend-fulfillment-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { shippingProfileDirectoryOutputPortIdentifier } from '../../../application/ports/ShippingProfileDirectoryOutputPort.js';
import { ShippingProfileDirectoryEnvironmentService } from '../../../application/services/ShippingProfileDirectoryEnvironmentService.js';
import { ShippingProfileReferenceResolver } from '../../../application/services/ShippingProfileReferenceResolver.js';
import { ShippingProfileDirectoryGrpcAdapter } from '../../grpc/adapters/ShippingProfileDirectoryGrpcAdapter.js';

export class ShippingProfileDirectoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(ShippingProfileDirectoryEnvironmentService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(ShippingProfileServiceClient)
        .toResolvedValue(
          (
            shippingProfileDirectoryEnvironmentService: ShippingProfileDirectoryEnvironmentService,
          ): ShippingProfileServiceClient =>
            new ShippingProfileServiceClient(
              shippingProfileDirectoryEnvironmentService.get()
                .fulfillmentGrpcAddress,
              credentials.createInsecure(),
            ),
          [ShippingProfileDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (
            shippingProfileServiceClient: ShippingProfileServiceClient,
          ): void => {
            shippingProfileServiceClient.close();
          },
        );

      options
        .bind(shippingProfileDirectoryOutputPortIdentifier)
        .to(ShippingProfileDirectoryGrpcAdapter)
        .inSingletonScope();

      options
        .bind(ShippingProfileReferenceResolver)
        .toSelf()
        .inSingletonScope();
    });
  }
}
