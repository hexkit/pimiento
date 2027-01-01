import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { type credentials as grpcCredentials } from '@grpc/grpc-js';
import {
  FulfillmentSetServiceClient,
  GeoZoneServiceClient,
  ServiceZoneServiceClient,
  ShippingOptionServiceClient,
  ShippingProfileServiceClient,
  StockLocationServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { PriceServiceClient } from '@pimiento/backend-price-currency-grpc';
import { Container, type Newable } from 'inversify';

import { HttpEnvironmentFixtures } from '../../../../env/application/fixtures/HttpEnvironmentFixtures.js';
import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../../../../env/application/services/HttpEnvironmentService.js';
import { FulfillmentSetHttpController } from '../../http/controllers/FulfillmentSetHttpController.js';
import { GeoZoneHttpController } from '../../http/controllers/GeoZoneHttpController.js';
import { ServiceZoneHttpController } from '../../http/controllers/ServiceZoneHttpController.js';
import { ShippingOptionHttpController } from '../../http/controllers/ShippingOptionHttpController.js';
import { ShippingProfileHttpController } from '../../http/controllers/ShippingProfileHttpController.js';
import { StockLocationHttpController } from '../../http/controllers/StockLocationHttpController.js';
import { FulfillmentHttpContainerModule } from './FulfillmentHttpContainerModule.js';

const {
  createInsecureMock,
  fulfillmentSetServiceClientMock,
  geoZoneServiceClientMock,
  insecureCredentialsFixture,
  serviceZoneServiceClientMock,
  shippingOptionServiceClientMock,
  shippingProfileServiceClientMock,
  stockLocationServiceClientMock,
} = vitest.hoisted(() => {
  const insecureCredentials: symbol = Symbol();

  return {
    createInsecureMock: vitest.fn(() => insecureCredentials),
    fulfillmentSetServiceClientMock: vitest.fn(
      function FulfillmentSetServiceClient(): void {},
    ),
    geoZoneServiceClientMock: vitest.fn(
      function GeoZoneServiceClient(): void {},
    ),
    insecureCredentialsFixture: insecureCredentials,
    serviceZoneServiceClientMock: vitest.fn(
      function ServiceZoneServiceClient(): void {},
    ),
    shippingOptionServiceClientMock: vitest.fn(
      function ShippingOptionServiceClient(): void {},
    ),
    shippingProfileServiceClientMock: vitest.fn(
      function ShippingProfileServiceClient(): void {},
    ),
    stockLocationServiceClientMock: vitest.fn(
      function StockLocationServiceClient(): void {},
    ),
  };
});

vitest.mock(import('@grpc/grpc-js'), async (importOriginal) => ({
  ...(await importOriginal()),
  credentials: {
    createInsecure: createInsecureMock,
  } as unknown as typeof grpcCredentials,
}));

vitest.mock(
  import('@pimiento/backend-fulfillment-grpc'),
  async (importOriginal) => ({
    ...(await importOriginal()),
    FulfillmentSetServiceClient:
      fulfillmentSetServiceClientMock as unknown as typeof FulfillmentSetServiceClient,
    GeoZoneServiceClient:
      geoZoneServiceClientMock as unknown as typeof GeoZoneServiceClient,
    ServiceZoneServiceClient:
      serviceZoneServiceClientMock as unknown as typeof ServiceZoneServiceClient,
    ShippingOptionServiceClient:
      shippingOptionServiceClientMock as unknown as typeof ShippingOptionServiceClient,
    ShippingProfileServiceClient:
      shippingProfileServiceClientMock as unknown as typeof ShippingProfileServiceClient,
    StockLocationServiceClient:
      stockLocationServiceClientMock as unknown as typeof StockLocationServiceClient,
  }),
);

describe(FulfillmentHttpContainerModule, () => {
  describe('constructor', () => {
    describe('when called, and the bindings are resolved twice', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(HttpEnvironmentService).toConstantValue({
          get: (): HttpEnvironment => HttpEnvironmentFixtures.any,
        } as HttpEnvironmentService);
        container
          .bind(PriceServiceClient)
          .toConstantValue({} as unknown as PriceServiceClient);
        container.load(new FulfillmentHttpContainerModule());

        container.get(FulfillmentSetServiceClient);
        container.get(GeoZoneServiceClient);
        container.get(ServiceZoneServiceClient);
        container.get(ShippingOptionServiceClient);
        container.get(ShippingProfileServiceClient);
        container.get(StockLocationServiceClient);
      });

      afterAll(() => {
        container.unbindAll();
        vitest.clearAllMocks();
      });

      it('should build one fulfillment set client for the fulfillment gRPC address with insecure credentials', () => {
        expect(fulfillmentSetServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.fulfillmentGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one geo zone client for the fulfillment gRPC address with insecure credentials', () => {
        expect(geoZoneServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.fulfillmentGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one service zone client for the fulfillment gRPC address with insecure credentials', () => {
        expect(serviceZoneServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.fulfillmentGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one shipping option client for the fulfillment gRPC address with insecure credentials', () => {
        expect(shippingOptionServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.fulfillmentGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one shipping profile client for the fulfillment gRPC address with insecure credentials', () => {
        expect(
          shippingProfileServiceClientMock,
        ).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.fulfillmentGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it('should build one stock location client for the fulfillment gRPC address with insecure credentials', () => {
        expect(stockLocationServiceClientMock).toHaveBeenCalledExactlyOnceWith(
          HttpEnvironmentFixtures.any.fulfillmentGrpcAddress,
          insecureCredentialsFixture,
        );
      });

      it.each<[string, Newable<object>]>([
        ['FulfillmentSetServiceClient', FulfillmentSetServiceClient],
        ['GeoZoneServiceClient', GeoZoneServiceClient],
        ['ServiceZoneServiceClient', ServiceZoneServiceClient],
        ['ShippingOptionServiceClient', ShippingOptionServiceClient],
        ['ShippingProfileServiceClient', ShippingProfileServiceClient],
        ['StockLocationServiceClient', StockLocationServiceClient],
        ['ShippingOptionHttpController', ShippingOptionHttpController],
        ['FulfillmentSetHttpController', FulfillmentSetHttpController],
        ['GeoZoneHttpController', GeoZoneHttpController],
        ['ServiceZoneHttpController', ServiceZoneHttpController],
        ['ShippingProfileHttpController', ShippingProfileHttpController],
        ['StockLocationHttpController', StockLocationHttpController],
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
