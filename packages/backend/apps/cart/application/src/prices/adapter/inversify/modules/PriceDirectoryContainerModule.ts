import { credentials } from '@grpc/grpc-js';
import {
  CurrencyServiceClient,
  PriceRegionCountryServiceClient,
  PriceRegionServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { CountryCurrencyFindQueryHandler } from '../../../application/handlers/CountryCurrencyFindQueryHandler.js';
import { priceDirectoryOutputPortIdentifier } from '../../../application/ports/PriceDirectoryOutputPort.js';
import { CountryCurrencyFinder } from '../../../application/services/CountryCurrencyFinder.js';
import { PriceDirectoryEnvironmentService } from '../../../application/services/PriceDirectoryEnvironmentService.js';
import { PriceFinder } from '../../../application/services/PriceFinder.js';
import { PriceDirectoryGrpcAdapter } from '../../grpc/adapters/PriceDirectoryGrpcAdapter.js';

export class PriceDirectoryContainerModule extends ContainerModule {
  constructor() {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(PriceDirectoryEnvironmentService)
        .toSelf()
        .inSingletonScope();

      options
        .bind(CurrencyServiceClient)
        .toResolvedValue(
          (
            priceDirectoryEnvironmentService: PriceDirectoryEnvironmentService,
          ): CurrencyServiceClient =>
            new CurrencyServiceClient(
              priceDirectoryEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [PriceDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (currencyServiceClient: CurrencyServiceClient): void => {
            currencyServiceClient.close();
          },
        );

      options
        .bind(PriceRegionCountryServiceClient)
        .toResolvedValue(
          (
            priceDirectoryEnvironmentService: PriceDirectoryEnvironmentService,
          ): PriceRegionCountryServiceClient =>
            new PriceRegionCountryServiceClient(
              priceDirectoryEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [PriceDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (
            priceRegionCountryServiceClient: PriceRegionCountryServiceClient,
          ): void => {
            priceRegionCountryServiceClient.close();
          },
        );

      options
        .bind(PriceRegionServiceClient)
        .toResolvedValue(
          (
            priceDirectoryEnvironmentService: PriceDirectoryEnvironmentService,
          ): PriceRegionServiceClient =>
            new PriceRegionServiceClient(
              priceDirectoryEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [PriceDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          (priceRegionServiceClient: PriceRegionServiceClient): void => {
            priceRegionServiceClient.close();
          },
        );

      options
        .bind(PriceServiceClient)
        .toResolvedValue(
          (
            priceDirectoryEnvironmentService: PriceDirectoryEnvironmentService,
          ): PriceServiceClient =>
            new PriceServiceClient(
              priceDirectoryEnvironmentService.get().priceGrpcAddress,
              credentials.createInsecure(),
            ),
          [PriceDirectoryEnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation((priceServiceClient: PriceServiceClient): void => {
          priceServiceClient.close();
        });

      options
        .bind(priceDirectoryOutputPortIdentifier)
        .to(PriceDirectoryGrpcAdapter)
        .inSingletonScope();

      options.bind(CountryCurrencyFindQueryHandler).toSelf().inSingletonScope();

      options.bind(CountryCurrencyFinder).toSelf().inSingletonScope();

      options.bind(PriceFinder).toSelf().inSingletonScope();
    });
  }
}
