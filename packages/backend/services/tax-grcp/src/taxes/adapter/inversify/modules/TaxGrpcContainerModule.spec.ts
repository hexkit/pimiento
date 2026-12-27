import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { TaxManagementInputPort } from '@pimiento/backend-tax-application';
import { Container } from 'inversify';

import { TaxGrpcService } from '../../grpc/services/TaxGrpcService.js';
import { TaxGrpcContainerModule } from './TaxGrpcContainerModule.js';

describe(TaxGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(TaxManagementInputPort)
          .toConstantValue(Symbol() as unknown as TaxManagementInputPort);
        container.load(new TaxGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind TaxGrpcService as a singleton', () => {
        const firstBinding: TaxGrpcService = container.get(TaxGrpcService);

        expect(firstBinding).toBeInstanceOf(TaxGrpcService);
        expect(container.get(TaxGrpcService)).toBe(firstBinding);
      });
    });
  });
});
