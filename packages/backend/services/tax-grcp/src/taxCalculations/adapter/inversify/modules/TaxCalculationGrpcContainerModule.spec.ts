import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { TaxCalculationInputPort } from '@pimiento/backend-tax-application';
import { Container } from 'inversify';

import { TaxCalculationGrpcService } from '../../grpc/services/TaxCalculationGrpcService.js';
import { TaxCalculationGrpcContainerModule } from './TaxCalculationGrpcContainerModule.js';

describe(TaxCalculationGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(TaxCalculationInputPort)
          .toConstantValue(Symbol() as unknown as TaxCalculationInputPort);
        container.load(new TaxCalculationGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind TaxCalculationGrpcService as a singleton', () => {
        const firstBinding: TaxCalculationGrpcService = container.get(
          TaxCalculationGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(TaxCalculationGrpcService);
        expect(container.get(TaxCalculationGrpcService)).toBe(firstBinding);
      });
    });
  });
});
