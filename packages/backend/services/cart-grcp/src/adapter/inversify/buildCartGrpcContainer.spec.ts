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

import { CartGrpcService } from '../../carts/adapter/grpc/services/CartGrpcService.js';
import { CartShippingOptionGrpcService } from '../../cartShippingOptions/adapter/grpc/services/CartShippingOptionGrpcService.js';
import { CartGrpcEnvironmentService } from '../../env/application/services/CartGrpcEnvironmentService.js';
import { CartGrpcErrorFilter } from '../../errors/adapter/grpc/filters/CartGrpcErrorFilter.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { buildCartGrpcContainer } from './buildCartGrpcContainer.js';

describe(buildCartGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      container = await buildCartGrpcContainer(loggerFixture);
    });

    afterAll(() => {
      container.unbindAll();
    });

    it('should bind CartGrpcEnvironmentService as a singleton', () => {
      const firstBinding: CartGrpcEnvironmentService = container.get(
        CartGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(CartGrpcEnvironmentService);
      expect(container.get(CartGrpcEnvironmentService)).toBe(firstBinding);
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should bind CartGrpcErrorFilter as a singleton', () => {
      const firstBinding: CartGrpcErrorFilter =
        container.get(CartGrpcErrorFilter);

      expect(firstBinding).toBeInstanceOf(CartGrpcErrorFilter);
      expect(container.get(CartGrpcErrorFilter)).toBe(firstBinding);
    });

    it('should bind CartGrpcService as a singleton', () => {
      const firstBinding: CartGrpcService = container.get(CartGrpcService);

      expect(firstBinding).toBeInstanceOf(CartGrpcService);
      expect(container.get(CartGrpcService)).toBe(firstBinding);
    });

    it('should bind CartShippingOptionGrpcService as a singleton', () => {
      const firstBinding: CartShippingOptionGrpcService = container.get(
        CartShippingOptionGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(CartShippingOptionGrpcService);
      expect(container.get(CartShippingOptionGrpcService)).toBe(firstBinding);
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
