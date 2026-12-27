import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { TaxRequirementManagementInputPort } from '@pimiento/backend-tax-application';
import { Container } from 'inversify';

import { TaxRequirementGrpcService } from '../../grpc/services/TaxRequirementGrpcService.js';
import { TaxRequirementGrpcContainerModule } from './TaxRequirementGrpcContainerModule.js';

describe(TaxRequirementGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(TaxRequirementManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as TaxRequirementManagementInputPort,
          );
        container.load(new TaxRequirementGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind TaxRequirementGrpcService as a singleton', () => {
        const firstBinding: TaxRequirementGrpcService = container.get(
          TaxRequirementGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(TaxRequirementGrpcService);
        expect(container.get(TaxRequirementGrpcService)).toBe(firstBinding);
      });
    });
  });
});
