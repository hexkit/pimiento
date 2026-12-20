import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { type Container } from 'inversify';

import { FulfillmentGrpcEnvironmentService } from '../../env/application/services/FulfillmentGrpcEnvironmentService.js';
import { ServiceZoneGrpcService } from '../../serviceZones/adapter/grpc/services/ServiceZoneGrpcService.js';
import { buildFulfillmentGrpcContainer } from './buildFulfillmentGrpcContainer.js';

describe(buildFulfillmentGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;

    beforeAll(async () => {
      container = await buildFulfillmentGrpcContainer();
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
