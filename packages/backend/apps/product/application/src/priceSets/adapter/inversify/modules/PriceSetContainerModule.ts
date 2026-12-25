import { credentials } from '@grpc/grpc-js';
import { PriceSetServiceClient } from '@pimiento/backend-price-currency-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { priceSetOutputPortIdentifier } from '../../../application/ports/PriceSetOutputPort.js';
import { PriceSetEnvironmentService } from '../../../application/services/PriceSetEnvironmentService.js';
import { PriceSetGrpcAdapter } from '../../grpc/adapters/PriceSetGrpcAdapter.js';

export class PriceSetContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options.bind(PriceSetEnvironmentService).toSelf().inSingletonScope();

      options
        .bind(PriceSetServiceClient)
        .toResolvedValue(
          (
            priceSetEnvironmentService: PriceSetEnvironmentService,
          ): PriceSetServiceClient =>
            new PriceSetServiceClient(
              priceSetEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [PriceSetEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (priceSetServiceClient: PriceSetServiceClient): void => {
            priceSetServiceClient.close();
          },
        );

      options
        .bind(priceSetOutputPortIdentifier)
        .to(PriceSetGrpcAdapter)
        .inSingletonScope();
    });
  }
}
