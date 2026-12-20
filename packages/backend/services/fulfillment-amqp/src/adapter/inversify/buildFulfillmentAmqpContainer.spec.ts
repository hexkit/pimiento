import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import {
  type CommandBus,
  type EventBus,
  type HandlerConfig,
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
import { StoreEntityRefInputPort } from '@pimiento/backend-fulfillment-application';
import {
  type Container,
  type ContainerModuleLoadOptions,
  type Newable,
} from 'inversify';

import { StoresCreatedAmqpHandler } from '../../stores/adapter/amqp/handlers/StoresCreatedAmqpHandler.js';
import { StoresDeletedAmqpHandler } from '../../stores/adapter/amqp/handlers/StoresDeletedAmqpHandler.js';
import { buildFulfillmentAmqpContainer } from './buildFulfillmentAmqpContainer.js';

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

describe(buildFulfillmentAmqpContainer, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let container: Container;

    beforeAll(async () => {
      vitest.stubEnv(
        'PIMIENTO_AMQP_URL',
        'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
      );

      loggerFixture = Symbol() as unknown as Logger;

      container = await buildFulfillmentAmqpContainer(loggerFixture);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should build the AMQP container module with listeners enabled and released failures', () => {
      expect(
        amqpContainerModuleConstructorMock,
      ).toHaveBeenCalledExactlyOnceWith(loggerFixture, {
        handlerErrorOutcome: 'release',
        listenersEnabled: true,
      });
    });

    it('should bind the AMQP transport provider', () => {
      expect(
        container.get<TransportProvider<unknown>>(
          amqpTransportProviderIdentifier,
        ),
      ).toBe(transportProviderFake);
    });

    it('should initialize the AMQP transport provider with both handlers on the fulfillment stores events queue', () => {
      const [, handlerConfigList]: [unknown, Iterable<HandlerConfig>] =
        transportProviderFake.initialize.mock.calls[0] as unknown as [
          unknown,
          Iterable<HandlerConfig>,
        ];

      expect(
        [...handlerConfigList].map((handlerConfig: HandlerConfig) => {
          const declaration: AmqpTransportDeclarationFields =
            handlerConfig.transport as unknown as AmqpTransportDeclarationFields;

          return {
            address: declaration.address,
            connectionIdentifier: declaration.connectionIdentifier,
            handler: handlerConfig.handler,
          };
        }),
      ).toStrictEqual([
        {
          address: '/queues/fulfillment.stores.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: StoresCreatedAmqpHandler,
        },
        {
          address: '/queues/fulfillment.stores.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: StoresDeletedAmqpHandler,
        },
      ]);
    });

    it.each<[string, symbol]>([
      ['command bus', commandBusIdentifier as symbol],
      ['event bus', eventBusIdentifier as symbol],
      ['query bus', queryBusIdentifier as symbol],
    ])('should bind the process %s', (_: string, identifier: symbol) => {
      const firstBinding: CommandBus | EventBus | QueryBus =
        container.get(identifier);

      expect(container.get(identifier)).toBe(firstBinding);
    });

    it('should bind StoreEntityRefInputPort', () => {
      expect(container.get(StoreEntityRefInputPort)).toBeInstanceOf(
        StoreEntityRefInputPort,
      );
    });

    it.each<[string, Newable<object>]>([
      ['StoresCreatedAmqpHandler', StoresCreatedAmqpHandler],
      ['StoresDeletedAmqpHandler', StoresDeletedAmqpHandler],
    ])('should bind %s', (_: string, handlerType: Newable<object>) => {
      expect(container.get(handlerType)).toBeInstanceOf(handlerType);
    });
  });
});
