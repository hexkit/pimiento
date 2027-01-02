import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import 'reflect-metadata';

import { configServiceIdentifier } from '@inversifyjs/config';
import { type Logger } from '@inversifyjs/logger';
import { TaxCalculationServiceClient } from '@pimiento/backend-tax-grpc';
import { Container, type Newable, type ServiceIdentifier } from 'inversify';

import { taxCalculationOutputPortIdentifier } from '../../../application/ports/TaxCalculationOutputPort.js';
import { TaxCalculationEnvironmentService } from '../../../application/services/TaxCalculationEnvironmentService.js';
import { TaxCalculationGrpcAdapter } from '../../grpc/adapters/TaxCalculationGrpcAdapter.js';
import { TaxCalculationContainerModule } from './TaxCalculationContainerModule.js';

describe(TaxCalculationContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container.bind(configServiceIdentifier).toConstantValue({
          get: (): object => ({
            PIMIENTO_CART_TAX_GRPC_ADDRESS: 'localhost:50000',
          }),
        });
        container.load(
          new TaxCalculationContainerModule({
            warn: vitest.fn(),
          } as Partial<Logger> as Logger),
        );
      });

      afterAll(() => {
        container.unbindAll();
      });

      it.each<[string, ServiceIdentifier<object>, Newable<object>]>([
        [
          'TaxCalculationEnvironmentService',
          TaxCalculationEnvironmentService,
          TaxCalculationEnvironmentService,
        ],
        [
          'TaxCalculationOutputPort',
          taxCalculationOutputPortIdentifier,
          TaxCalculationGrpcAdapter,
        ],
        [
          'TaxCalculationServiceClient',
          TaxCalculationServiceClient,
          TaxCalculationServiceClient,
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
