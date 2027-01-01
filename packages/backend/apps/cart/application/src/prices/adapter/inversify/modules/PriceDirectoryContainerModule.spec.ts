import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import {
  CurrencyServiceClient,
  PriceRegionCountryServiceClient,
  PriceRegionServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { CountryCurrencyFindQueryHandler } from '../../../application/handlers/CountryCurrencyFindQueryHandler.js';
import { priceDirectoryOutputPortIdentifier } from '../../../application/ports/PriceDirectoryOutputPort.js';
import { CountryCurrencyFinder } from '../../../application/services/CountryCurrencyFinder.js';
import { PriceDirectoryEnvironmentService } from '../../../application/services/PriceDirectoryEnvironmentService.js';
import { PriceFinder } from '../../../application/services/PriceFinder.js';
import { PriceDirectoryGrpcAdapter } from '../../grpc/adapters/PriceDirectoryGrpcAdapter.js';
import { PriceDirectoryContainerModule } from './PriceDirectoryContainerModule.js';

describe(PriceDirectoryContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        for (const serviceIdentifier of [
          configServiceIdentifier,
        ] as ServiceIdentifier[]) {
          container.bind(serviceIdentifier).toConstantValue({
            get: (): object => ({
              PIMIENTO_CART_PRICE_GRPC_ADDRESS: 'localhost:50000',
            }),
          });
        }

        container.load(new PriceDirectoryContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'PriceDirectoryOutputPort',
          priceDirectoryOutputPortIdentifier,
          PriceDirectoryGrpcAdapter,
        ],
        ['CountryCurrencyFinder', CountryCurrencyFinder, CountryCurrencyFinder],
        [
          'CountryCurrencyFindQueryHandler',
          CountryCurrencyFindQueryHandler,
          CountryCurrencyFindQueryHandler,
        ],
        ['PriceFinder', PriceFinder, PriceFinder],
        ['CurrencyServiceClient', CurrencyServiceClient, CurrencyServiceClient],
        [
          'PriceRegionCountryServiceClient',
          PriceRegionCountryServiceClient,
          PriceRegionCountryServiceClient,
        ],
        [
          'PriceRegionServiceClient',
          PriceRegionServiceClient,
          PriceRegionServiceClient,
        ],
        ['PriceServiceClient', PriceServiceClient, PriceServiceClient],
        [
          'PriceDirectoryEnvironmentService',
          PriceDirectoryEnvironmentService,
          PriceDirectoryEnvironmentService,
        ],
      ])(
        'should bind %s as a singleton',
        (
          _: string,
          serviceIdentifier: ServiceIdentifier<object>,
          implementation: Newable<object>,
        ) => {
          const instance: object = container.get(serviceIdentifier);

          expect(instance).toBeInstanceOf(implementation);
          expect(container.get(serviceIdentifier)).toBe(instance);
        },
      );
    });
  });
});
