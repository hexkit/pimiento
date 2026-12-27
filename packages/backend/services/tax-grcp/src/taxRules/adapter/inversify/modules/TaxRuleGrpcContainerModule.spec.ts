import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { TaxRuleManagementInputPort } from '@pimiento/backend-tax-application';
import { Container } from 'inversify';

import { TaxRuleGrpcService } from '../../grpc/services/TaxRuleGrpcService.js';
import { TaxRuleGrpcContainerModule } from './TaxRuleGrpcContainerModule.js';

describe(TaxRuleGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(TaxRuleManagementInputPort)
          .toConstantValue(Symbol() as unknown as TaxRuleManagementInputPort);
        container.load(new TaxRuleGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind TaxRuleGrpcService as a singleton', () => {
        const firstBinding: TaxRuleGrpcService =
          container.get(TaxRuleGrpcService);

        expect(firstBinding).toBeInstanceOf(TaxRuleGrpcService);
        expect(container.get(TaxRuleGrpcService)).toBe(firstBinding);
      });
    });
  });
});
