import { credentials } from '@grpc/grpc-js';
import {
  CurrencyServiceClient,
  PriceRegionCountryServiceClient,
  PriceRegionServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { CurrencyHttpController } from '../../http/controllers/CurrencyHttpController.js';
import { PriceRegionHttpController } from '../../http/controllers/PriceRegionHttpController.js';
import { StoreCountryHttpController } from '../../http/controllers/StoreCountryHttpController.js';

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
        .bind(PriceRegionCountryServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): PriceRegionCountryServiceClient =>
            new PriceRegionCountryServiceClient(
              httpEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [HttpEnvironmentService],
        )
        .inSingletonScope();

      options
        .bind(PriceRegionServiceClient)
        .toResolvedValue(
          (
            httpEnvironmentService: HttpEnvironmentService,
          ): PriceRegionServiceClient =>
            new PriceRegionServiceClient(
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

      options.bind(PriceRegionHttpController).toSelf().inSingletonScope();

      options.bind(StoreCountryHttpController).toSelf().inSingletonScope();
    });
  }
}
