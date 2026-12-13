import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { EnvironmentService } from '@pimiento/backend-auth-application';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { type Container } from 'inversify';

import { UserGrpcService } from '../../users/adapter/grpc/services/UserGrpcService.js';
import { buildAuthGrpcContainer } from './buildAuthGrpcContainer.js';

describe(buildAuthGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;

    beforeAll(async () => {
      vitest.stubEnv('PIMIENTO_AUTH_GRPC_PORT', '50999');

      container = await buildAuthGrpcContainer();
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should bind UserGrpcService as a singleton', () => {
      const firstBinding: UserGrpcService = container.get(UserGrpcService);
      const secondBinding: UserGrpcService = container.get(UserGrpcService);

      expect(firstBinding).toBeInstanceOf(UserGrpcService);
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

    it('should let a process variable override the .env value', () => {
      expect(container.get(EnvironmentService).get().grpcPort).toBe('50999');
    });
  });
});
