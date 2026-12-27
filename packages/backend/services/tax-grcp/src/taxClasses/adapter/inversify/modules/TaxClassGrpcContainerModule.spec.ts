import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { TaxClassManagementInputPort } from '@pimiento/backend-tax-application';
import { Container } from 'inversify';

import { TaxClassGrpcService } from '../../grpc/services/TaxClassGrpcService.js';
import { TaxClassGrpcContainerModule } from './TaxClassGrpcContainerModule.js';

describe(TaxClassGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(TaxClassManagementInputPort)
          .toConstantValue(Symbol() as unknown as TaxClassManagementInputPort);
        container.load(new TaxClassGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind TaxClassGrpcService as a singleton', () => {
        const firstBinding: TaxClassGrpcService =
          container.get(TaxClassGrpcService);

        expect(firstBinding).toBeInstanceOf(TaxClassGrpcService);
        expect(container.get(TaxClassGrpcService)).toBe(firstBinding);
      });
    });
  });
});
