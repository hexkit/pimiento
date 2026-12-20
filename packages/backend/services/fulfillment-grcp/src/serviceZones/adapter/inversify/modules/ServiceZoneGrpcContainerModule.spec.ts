import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import { ServiceZoneManagementInputPort } from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ServiceZoneGrpcErrorFilter } from '../../grpc/filters/ServiceZoneGrpcErrorFilter.js';
import { ServiceZoneGrpcService } from '../../grpc/services/ServiceZoneGrpcService.js';
import { ServiceZoneGrpcContainerModule } from './ServiceZoneGrpcContainerModule.js';

describe(ServiceZoneGrpcContainerModule, () => {
  describe('constructor', () => {
    describe('when called', () => {
      let container: Container;

      beforeAll(() => {
        container = new Container();

        container
          .bind(loggerServiceIdentifier)
          .toConstantValue(Symbol() as unknown as Logger);
        container
          .bind(ServiceZoneManagementInputPort)
          .toConstantValue(
            Symbol() as unknown as ServiceZoneManagementInputPort,
          );
        container.load(new ServiceZoneGrpcContainerModule());
      });

      afterAll(() => {
        container.unbindAll();
      });

      it('should bind ServiceZoneGrpcErrorFilter as a singleton', () => {
        const firstBinding: ServiceZoneGrpcErrorFilter = container.get(
          ServiceZoneGrpcErrorFilter,
        );

        expect(firstBinding).toBeInstanceOf(ServiceZoneGrpcErrorFilter);
        expect(container.get(ServiceZoneGrpcErrorFilter)).toBe(firstBinding);
      });

      it('should bind ServiceZoneGrpcService as a singleton', () => {
        const firstBinding: ServiceZoneGrpcService = container.get(
          ServiceZoneGrpcService,
        );

        expect(firstBinding).toBeInstanceOf(ServiceZoneGrpcService);
        expect(container.get(ServiceZoneGrpcService)).toBe(firstBinding);
      });
    });
  });
});
