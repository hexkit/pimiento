import { credentials } from '@grpc/grpc-js';
import {
  CurrencyServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { CurrencyHttpController } from '../../http/controllers/CurrencyHttpController.js';

export class PriceHttpContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(CurrencyServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): CurrencyServiceClient =>
            new CurrencyServiceClient(
              httpEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(PriceServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): PriceServiceClient =>
            new PriceServiceClient(
              httpEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options.bind(CurrencyHttpController).toSelf().inSingletonScope();
    });
  }
}
