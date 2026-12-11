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

import { CurrencyGrpcService } from '../../currencies/adapter/grpc/services/CurrencyGrpcService.js';
import { buildPriceGrpcContainer } from './buildPriceGrpcContainer.js';

describe(buildPriceGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;

    beforeAll(async () => {
      container = await buildPriceGrpcContainer();
    });

    afterAll(() => {
      container.unbindAll();
    });

    it('should bind CurrencyGrpcService as a singleton', () => {
      const firstBinding: CurrencyGrpcService =
        container.get(CurrencyGrpcService);
      const secondBinding: CurrencyGrpcService =
        container.get(CurrencyGrpcService);

      expect(firstBinding).toBeInstanceOf(CurrencyGrpcService);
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
