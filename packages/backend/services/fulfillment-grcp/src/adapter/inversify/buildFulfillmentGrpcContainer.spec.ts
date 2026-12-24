import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { type Container } from 'inversify';

import { FulfillmentGrpcEnvironmentService } from '../../env/application/services/FulfillmentGrpcEnvironmentService.js';
import { FulfillmentSetGrpcService } from '../../fulfillmentSets/adapter/grpc/services/FulfillmentSetGrpcService.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { GeoZoneGrpcService } from '../../serviceZones/adapter/grpc/services/GeoZoneGrpcService.js';
import { ServiceZoneGrpcService } from '../../serviceZones/adapter/grpc/services/ServiceZoneGrpcService.js';
import { ShippingOptionGrpcService } from '../../shippingOptions/adapter/grpc/services/ShippingOptionGrpcService.js';
import { ShippingProfileGrpcService } from '../../shippingProfiles/adapter/grpc/services/ShippingProfileGrpcService.js';
import { buildFulfillmentGrpcContainer } from './buildFulfillmentGrpcContainer.js';

describe(buildFulfillmentGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      container = await buildFulfillmentGrpcContainer(loggerFixture);
    });

    afterAll(() => {
      container.unbindAll();
    });

    it('should bind FulfillmentGrpcEnvironmentService as a singleton', () => {
      const firstBinding: FulfillmentGrpcEnvironmentService = container.get(
        FulfillmentGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(FulfillmentGrpcEnvironmentService);
      expect(container.get(FulfillmentGrpcEnvironmentService)).toBe(
        firstBinding,
      );
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should bind FulfillmentSetGrpcService as a singleton', () => {
      const firstBinding: FulfillmentSetGrpcService = container.get(
        FulfillmentSetGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(FulfillmentSetGrpcService);
      expect(container.get(FulfillmentSetGrpcService)).toBe(firstBinding);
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
      const secondBinding: ServiceZoneGrpcService = container.get(
        ServiceZoneGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(ServiceZoneGrpcService);
      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind ShippingOptionGrpcService as a singleton', () => {
      const firstBinding: ShippingOptionGrpcService = container.get(
        ShippingOptionGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(ShippingOptionGrpcService);
      expect(container.get(ShippingOptionGrpcService)).toBe(firstBinding);
    });

    it('should bind ShippingProfileGrpcService as a singleton', () => {
      const firstBinding: ShippingProfileGrpcService = container.get(
        ShippingProfileGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(ShippingProfileGrpcService);
      expect(container.get(ShippingProfileGrpcService)).toBe(firstBinding);
    });

    it('should bind the process command bus as a singleton', () => {
      const firstBinding: CommandBus = container.get(commandBusIdentifier);
      const secondBinding: CommandBus = container.get(commandBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process event bus as a singleton', () => {
      const firstBinding: EventBus = container.get(eventBusIdentifier);
      const secondBinding: EventBus = container.get(eventBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });

    it('should bind the process query bus as a singleton', () => {
      const firstBinding: QueryBus = container.get(queryBusIdentifier);
      const secondBinding: QueryBus = container.get(queryBusIdentifier);

      expect(secondBinding).toBe(firstBinding);
    });
  });
});
