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

import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { StoreGrpcErrorFilter } from '../../stores/adapter/grpc/filters/StoreGrpcErrorFilter.js';
import { StoreGrpcService } from '../../stores/adapter/grpc/services/StoreGrpcService.js';
import { buildStoreGrpcContainer } from './buildStoreGrpcContainer.js';

describe(buildStoreGrpcContainer, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let container: Container;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      container = await buildStoreGrpcContainer(loggerFixture);
    });

    afterAll(() => {
      container.unbindAll();
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should bind StoreGrpcService as a singleton', () => {
      const firstBinding: StoreGrpcService = container.get(StoreGrpcService);

      expect(firstBinding).toBeInstanceOf(StoreGrpcService);
      expect(container.get(StoreGrpcService)).toBe(firstBinding);
    });

    it('should bind StoreGrpcErrorFilter as a singleton', () => {
      const firstBinding: StoreGrpcErrorFilter =
        container.get(StoreGrpcErrorFilter);

      expect(firstBinding).toBeInstanceOf(StoreGrpcErrorFilter);
      expect(container.get(StoreGrpcErrorFilter)).toBe(firstBinding);
    });

    it('should bind the process command bus as a singleton', () => {
      const firstBinding: CommandBus = container.get(commandBusIdentifier);

      expect(container.get(commandBusIdentifier)).toBe(firstBinding);
    });

    it('should bind the process event bus as a singleton', () => {
      const firstBinding: EventBus = container.get(eventBusIdentifier);

      expect(container.get(eventBusIdentifier)).toBe(firstBinding);
    });

    it('should bind the process query bus as a singleton', () => {
      const firstBinding: QueryBus = container.get(queryBusIdentifier);

      expect(container.get(queryBusIdentifier)).toBe(firstBinding);
    });
  });
});
