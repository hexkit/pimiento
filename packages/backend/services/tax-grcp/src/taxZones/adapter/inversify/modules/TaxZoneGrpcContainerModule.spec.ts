import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { TaxZoneManagementInputPort } from '@pimiento/backend-tax-application';
import { Container } from 'inversify';

import { TaxZoneGrpcService } from '../../grpc/services/TaxZoneGrpcService.js';
import { TaxZoneGrpcContainerModule } from './TaxZoneGrpcContainerModule.js';

describe(TaxZoneGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(TaxZoneManagementInputPort)
          .toConstantValue(Symbol() as unknown as TaxZoneManagementInputPort);
        container.load(new TaxZoneGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind TaxZoneGrpcService as a singleton', () => {
        const firstBinding: TaxZoneGrpcService =
          container.get(TaxZoneGrpcService);

        expect(firstBinding).toBeInstanceOf(TaxZoneGrpcService);
        expect(container.get(TaxZoneGrpcService)).toBe(firstBinding);
      });
    });
  });
});
