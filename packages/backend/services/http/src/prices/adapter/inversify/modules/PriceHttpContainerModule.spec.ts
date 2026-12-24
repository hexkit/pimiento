import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import {
  CurrencyServiceClient,
  PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';
import { Container, type Newable } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { CurrencyHttpController } from '../../http/controllers/CurrencyHttpController.js';
import { PriceHttpContainerModule } from './PriceHttpContainerModule.js';

const {
  createInsecureMock,
  currencyServiceClientMock,
  insecureCredentialsFixture,
  priceServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    createInsecureMock: vitest.fn(() => insecureCredentials),
    currencyServiceClientMock: vitest.fn(
      function CurrencyServiceClient(): void {},
    ),
    insecureCredentialsFixture: insecureCredentials,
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
        container.load(new PriceHttpContainerModule());

        container.get(CurrencyServiceClient);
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

      it('should build one price client for the price gRPC address with insecure credentials', () => {
        expect(priceServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.priceGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it.each<[string, Newable<object>]>([
        ['CurrencyServiceClient', CurrencyServiceClient],
        ['PriceServiceClient', PriceServiceClient],
        ['CurrencyHttpController', CurrencyHttpController],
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
