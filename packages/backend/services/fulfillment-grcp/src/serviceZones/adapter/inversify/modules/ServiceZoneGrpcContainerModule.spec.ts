import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import 'reflect-metadata';

import { type Logger } from '@inversifyjs/logger';
import {
  GeoZoneManagementInputPort,
  ServiceZoneManagementInputPort,
} from '@pimiento/backend-fulfillment-application';
import { Container } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { GeoZoneGrpcService } from '../../grpc/services/GeoZoneGrpcService.js';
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
          .bind(GeoZoneManagementInputPort)
          .toConstantValue(Symbol() as unknown as GeoZoneManagementInputPort);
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

      it('should bind GeoZoneGrpcService as a singleton', () => {
        const firstBinding: GeoZoneGrpcService =
          container.get(GeoZoneGrpcService);

        expect(firstBinding).toBeInstanceOf(GeoZoneGrpcService);
        expect(container.get(GeoZoneGrpcService)).toBe(firstBinding);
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
