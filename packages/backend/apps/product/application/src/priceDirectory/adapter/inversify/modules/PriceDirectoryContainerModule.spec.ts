import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { PriceServiceClient } from '@pimiento/backend-price-currency-grpc';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { PriceSetEnvironmentService } from '../../../../priceSets/application/services/PriceSetEnvironmentService.js';
import { priceDirectoryOutputPortIdentifier } from '../../../application/ports/PriceDirectoryOutputPort.js';
import { PriceDirectoryGrpcAdapter } from '../../grpc/adapters/PriceDirectoryGrpcAdapter.js';
import { PriceDirectoryContainerModule } from './PriceDirectoryContainerModule.js';

describe(PriceDirectoryContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(PriceSetEnvironmentService).toConstantValue({
          get: () => ({ priceGrpcAddress: 'localhost:50052' }),
        } as Partial<PriceSetEnvironmentService> as PriceSetEnvironmentService);
        container.load(new PriceDirectoryContainerModule());
      });

      afterAll(async () => {
        await container.unbindAllAsync();
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        ['PriceServiceClient', PriceServiceClient, PriceServiceClient],
        [
          'priceDirectoryOutputPortIdentifier',
          priceDirectoryOutputPortIdentifier,
          PriceDirectoryGrpcAdapter,
        ],
      ])(
        'should bind %s as a singleton',
        (
          _: string,
          serviceIdentifier: ServiceIdentifier<object>,
          expected: Newable<object>,
        ) => {
          const firstBinding: object = container.get(serviceIdentifier);

          expect(firstBinding).toBeInstanceOf(expected);
          expect(container.get(serviceIdentifier)).toBe(firstBinding);
        },
      );
    });
  });
});
