import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import {
  CurrencyServiceClient,
  PriceRegionCountryServiceClient,
  PriceRegionServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { StoreServiceClient } from '@pimiento/backend-store-store-grpc';
import { Container, type Newable } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { CurrencyHttpController } from '../../http/controllers/CurrencyHttpController.js';
import { PriceRegionHttpController } from '../../http/controllers/PriceRegionHttpController.js';
import { StoreCountryHttpController } from '../../http/controllers/StoreCountryHttpController.js';
import { PriceHttpContainerModule } from './PriceHttpContainerModule.js';

const {
  createInsecureMock,
  currencyServiceClientMock,
  insecureCredentialsFixture,
  priceRegionCountryServiceClientMock,
  priceRegionServiceClientMock,
  priceServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    createInsecureMock: vitest.fn(() => insecureCredentials),
    currencyServiceClientMock: vitest.fn(
      function CurrencyServiceClient(): void {},
    ),
    insecureCredentialsFixture: insecureCredentials,
    priceRegionCountryServiceClientMock: vitest.fn(
      function PriceRegionCountryServiceClient(): void {},
    ),
    priceRegionServiceClientMock: vitest.fn(
      function PriceRegionServiceClient(): void {},
    ),
    priceServiceClientMock: vitest.fn(function PriceServiceClient(): void {}),
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => ({
  ...(await importOriginal()),
  credentials: {
    createInsecure: createInsecureMock,
  } as unknown as typeof grpcCredentials,
}));

vitest.mock(
  import('@pimiento/backend-price-currency-grpc'),
  async (importOriginal) => ({
    ...(await importOriginal()),
    CurrencyServiceClient:
      currencyServiceClientMock as unknown as typeof CurrencyServiceClient,
    PriceRegionCountryServiceClient:
      priceRegionCountryServiceClientMock as unknown as typeof PriceRegionCountryServiceClient,
    PriceRegionServiceClient:
      priceRegionServiceClientMock as unknown as typeof PriceRegionServiceClient,
    PriceServiceClient:
      priceServiceClientMock as unknown as typeof PriceServiceClient,
  }),
);

describe(PriceHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the bindings are resolved twice', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container
          .bind(StoreServiceClient)
          .toConstantValue(
            {} as Partial<StoreServiceClient> as StoreServiceClient,
          );
        container.load(new PriceHttpContainerModule());

        container.get(CurrencyServiceClient);
        container.get(PriceRegionCountryServiceClient);
        container.get(PriceRegionServiceClient);
        container.get(PriceServiceClient);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should build one currency client for the price gRPC address with insecure credentials', () => {
        expect(currencyServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.priceGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one price region country client for the price gRPC address with insecure credentials', () => {
        expect(
          priceRegionCountryServiceClientMock,
        ).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.priceGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one price region client for the price gRPC address with insecure credentials', () => {
        expect(priceRegionServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.priceGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one price client for the price gRPC address with insecure credentials', () => {
        expect(priceServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.priceGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it.each<[string, Newable<object>]>([
        ['CurrencyServiceClient', CurrencyServiceClient],
        ['PriceRegionCountryServiceClient', PriceRegionCountryServiceClient],
        ['PriceRegionServiceClient', PriceRegionServiceClient],
        ['PriceServiceClient', PriceServiceClient],
        ['CurrencyHttpController', CurrencyHttpController],
        ['PriceRegionHttpController', PriceRegionHttpController],
        ['StoreCountryHttpController', StoreCountryHttpController],
      ])(
        'should bind %s as a singleton',
        (_: string, serviceIdentifier: Newable<object>) => {
          expect(container.get(serviceIdentifier)).toBe(
            container.get(serviceIdentifier),
          );
        },
      );
    });
  });
});
