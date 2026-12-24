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

import { CurrencyGrpcService } from '../../currencies/adapter/grpc/services/CurrencyGrpcService.js';
import { PriceGrpcErrorFilter } from '../../errors/adapter/grpc/filters/PriceGrpcErrorFilter.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { PriceGrpcService } from '../../priceSets/adapter/grpc/services/PriceGrpcService.js';
import { PriceSetGrpcService } from '../../priceSets/adapter/grpc/services/PriceSetGrpcService.js';
import { buildPriceGrpcContainer } from './buildPriceGrpcContainer.js';

describe(buildPriceGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      loggerFixture = Symbol() as unknown as Logger;

      container = await buildPriceGrpcContainer(loggerFixture);
    });

    afterAll(() => {
      container.unbindAll();
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should bind PriceGrpcErrorFilter as a singleton', () => {
      const firstBinding: PriceGrpcErrorFilter =
        container.get(PriceGrpcErrorFilter);

      expect(firstBinding).toBeInstanceOf(PriceGrpcErrorFilter);
      expect(container.get(PriceGrpcErrorFilter)).toBe(firstBinding);
    });

    it('should bind PriceGrpcService as a singleton', () => {
      const firstBinding: PriceGrpcService = container.get(PriceGrpcService);

      expect(firstBinding).toBeInstanceOf(PriceGrpcService);
      expect(container.get(PriceGrpcService)).toBe(firstBinding);
    });

    it('should bind PriceSetGrpcService as a singleton', () => {
      const firstBinding: PriceSetGrpcService =
        container.get(PriceSetGrpcService);

      expect(firstBinding).toBeInstanceOf(PriceSetGrpcService);
      expect(container.get(PriceSetGrpcService)).toBe(firstBinding);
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
