import { credentials } from '@grpc/grpc-js';
import { PriceServiceClient } from '@pimiento/backend-price-currency-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { PriceSetEnvironmentService } from '../../../../priceSets/application/services/PriceSetEnvironmentService.js';
import { priceDirectoryOutputPortIdentifier } from '../../../application/ports/PriceDirectoryOutputPort.js';
import { PriceDirectoryGrpcAdapter } from '../../grpc/adapters/PriceDirectoryGrpcAdapter.js';

export class PriceDirectoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(PriceServiceClient)
        .toResolvedValue(
          (
            priceSetEnvironmentService: PriceSetEnvironmentService,
          ): PriceServiceClient =>
            new PriceServiceClient(
              priceSetEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [PriceSetEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((priceServiceClient: PriceServiceClient): void => {
          priceServiceClient.close();
        });

      options
        .bind(priceDirectoryOutputPortIdentifier)
        .to(PriceDirectoryGrpcAdapter)
        .inSingletonScope();
    });
  }
}
