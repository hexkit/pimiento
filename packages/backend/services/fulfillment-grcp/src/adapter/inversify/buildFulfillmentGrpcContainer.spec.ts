import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Container } from 'inversify';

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
  });
});
