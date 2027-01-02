import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import {
  ServiceZoneServiceClient,
  ShippingOptionServiceClient,
  StockLocationServiceClient,
} from '@pimiento/backend-fulfillment-grpc';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { fulfillmentDirectoryOutputPortIdentifier } from '../../../application/ports/FulfillmentDirectoryOutputPort.js';
import { FulfillmentDirectoryEnvironmentService } from '../../../application/services/FulfillmentDirectoryEnvironmentService.js';
import { FulfillmentDirectoryGrpcAdapter } from '../../grpc/adapters/FulfillmentDirectoryGrpcAdapter.js';
import { FulfillmentDirectoryContainerModule } from './FulfillmentDirectoryContainerModule.js';

describe(FulfillmentDirectoryContainerModule, () => {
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
              PIMIENTO_CART_FULFILLMENT_GRPC_ADDRESS: 'localhost:50000',
            }),
          });
        }

        container.load(new FulfillmentDirectoryContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'FulfillmentDirectoryOutputPort',
          fulfillmentDirectoryOutputPortIdentifier,
          FulfillmentDirectoryGrpcAdapter,
        ],
        [
          'ServiceZoneServiceClient',
          ServiceZoneServiceClient,
          ServiceZoneServiceClient,
        ],
        [
          'ShippingOptionServiceClient',
          ShippingOptionServiceClient,
          ShippingOptionServiceClient,
        ],
        [
          'StockLocationServiceClient',
          StockLocationServiceClient,
          StockLocationServiceClient,
        ],
        [
          'FulfillmentDirectoryEnvironmentService',
          FulfillmentDirectoryEnvironmentService,
          FulfillmentDirectoryEnvironmentService,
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
