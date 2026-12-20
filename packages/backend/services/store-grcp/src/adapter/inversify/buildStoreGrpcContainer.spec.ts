import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type MessageRouteConfig,
  type QueryBus,
  type TransportProvider,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import { amqpTransportProviderIdentifier } from '@pimiento/backend-amqp';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import { storesEventsSerializers } from '@pimiento/backend-store-store-events';
import { type Container, type ContainerModuleLoadOptions } from 'inversify';

import { StoreGrpcEnvironmentService } from '../../env/application/services/StoreGrpcEnvironmentService.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { StoreManagerGrpcService } from '../../storeManagers/adapter/grpc/services/StoreManagerGrpcService.js';
import { StoreGrpcErrorFilter } from '../../stores/adapter/grpc/filters/StoreGrpcErrorFilter.js';
import { StoreGrpcService } from '../../stores/adapter/grpc/services/StoreGrpcService.js';
import { buildStoreGrpcContainer } from './buildStoreGrpcContainer.js';

interface AmqpTransportDeclarationFields {
  address: string;
  connectionIdentifier: string | symbol;
}

const { amqpContainerModuleConstructorMock, transportProviderFake } =
  vitest.hoisted(() => ({
    amqpContainerModuleConstructorMock: vitest.fn(),
    transportProviderFake: {
      getConfigList: vitest.fn(() => []),
      getIdentifier: vitest.fn(() =>
        Symbol.for(
          '@inversifyjs/framework-cqrs-amqp/v1Dot0/transportIdentifier',
        ),
      ),
      initialize: vitest.fn(async () => undefined),
      send: vitest.fn(async () => undefined),
    },
  }));

vitest.mock(import('@pimiento/backend-amqp'), async (importOriginal) => {
  const actual: Awaited<ReturnType<typeof importOriginal>> =
    await importOriginal();
  const { ContainerModule } = await import('inversify');

  class AmqpContainerModuleFake extends ContainerModule {
    constructor(logger: Logger, moduleOptions?: unknown) {
      super((options: ContainerModuleLoadOptions) => {
        options
          .bind(actual.amqpTransportProviderIdentifier)
          .toConstantValue(transportProviderFake as never);
      });

      amqpContainerModuleConstructorMock(logger, moduleOptions);
    }
  }

  return {
    ...actual,
    AmqpContainerModule: AmqpContainerModuleFake,
  };
});

describe(buildStoreGrpcContainer, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let container: Container;

    beforeAll(async () => {
      vitest.stubEnv(
        'PIMIENTO_AMQP_URL',
        'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
      );

      loggerFixture = Symbol() as unknown as Logger;

      container = await buildStoreGrpcContainer(loggerFixture);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should build the AMQP container module with the logger and the stores events serializers', () => {
      expect(
        amqpContainerModuleConstructorMock,
      ).toHaveBeenCalledExactlyOnceWith(loggerFixture, {
        serializers: storesEventsSerializers,
      });
    });

    it('should bind the AMQP transport provider', () => {
      expect(
        container.get<TransportProvider<unknown>>(
          amqpTransportProviderIdentifier,
        ),
      ).toBe(transportProviderFake);
    });

    it('should initialize the AMQP transport provider with the stores events routes', () => {
      const [, , messageRouteConfigList]: [
        unknown,
        unknown,
        Iterable<MessageRouteConfig>,
      ] = transportProviderFake.initialize.mock.calls[0] as unknown as [
        unknown,
        unknown,
        Iterable<MessageRouteConfig>,
      ];

      expect(
        [...messageRouteConfigList].map(
          (messageRouteConfig: MessageRouteConfig) => {
            const declaration: AmqpTransportDeclarationFields =
              messageRouteConfig.transport as unknown as AmqpTransportDeclarationFields;

            return {
              address: declaration.address,
              connectionIdentifier: declaration.connectionIdentifier,
              messageIdentifier: messageRouteConfig.message.identifier,
            };
          },
        ),
      ).toStrictEqual([
        {
          address: '/exchanges/stores.events/store.stores.created',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'store.stores.created',
        },
        {
          address: '/exchanges/stores.events/store.stores.deleted',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'store.stores.deleted',
        },
      ]);
    });

    it('should bind StoreGrpcService as a singleton', () => {
      const firstBinding: StoreGrpcService = container.get(StoreGrpcService);

      expect(firstBinding).toBeInstanceOf(StoreGrpcService);
      expect(container.get(StoreGrpcService)).toBe(firstBinding);
    });

    it('should bind StoreManagerGrpcService as a singleton', () => {
      const firstBinding: StoreManagerGrpcService = container.get(
        StoreManagerGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(StoreManagerGrpcService);
      expect(container.get(StoreManagerGrpcService)).toBe(firstBinding);
    });

    it('should bind StoreGrpcEnvironmentService as a singleton', () => {
      const firstBinding: StoreGrpcEnvironmentService = container.get(
        StoreGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(StoreGrpcEnvironmentService);
      expect(container.get(StoreGrpcEnvironmentService)).toBe(firstBinding);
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
