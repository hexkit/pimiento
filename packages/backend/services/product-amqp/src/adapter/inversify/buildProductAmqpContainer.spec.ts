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
import {
  IndexedProductSynchronizationInputPort,
  ShippingProfileEntityRefInputPort,
  StoreEntityRefInputPort,
  TaxClassEntityRefInputPort,
} from '@pimiento/backend-product-application';
import { productsEventsSerializers } from '@pimiento/backend-product-events';
import {
  type Container,
  type ContainerModuleLoadOptions,
  type Newable,
} from 'inversify';

import { ProductsChangedAmqpHandler } from '../../products/adapter/amqp/handlers/ProductsChangedAmqpHandler.js';
import { ShippingProfilesCreatedAmqpHandler } from '../../shippingProfiles/adapter/amqp/handlers/ShippingProfilesCreatedAmqpHandler.js';
import { ShippingProfilesDeletedAmqpHandler } from '../../shippingProfiles/adapter/amqp/handlers/ShippingProfilesDeletedAmqpHandler.js';
import { StoresCreatedAmqpHandler } from '../../stores/adapter/amqp/handlers/StoresCreatedAmqpHandler.js';
import { StoresDeletedAmqpHandler } from '../../stores/adapter/amqp/handlers/StoresDeletedAmqpHandler.js';
import { TaxClassesCreatedAmqpHandler } from '../../taxClasses/adapter/amqp/handlers/TaxClassesCreatedAmqpHandler.js';
import { TaxClassesDeletedAmqpHandler } from '../../taxClasses/adapter/amqp/handlers/TaxClassesDeletedAmqpHandler.js';
import { buildProductAmqpContainer } from './buildProductAmqpContainer.js';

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

describe(buildProductAmqpContainer, () => {
  describe('when called', () => {
    let loggerFixture: Logger;
    let container: Container;

    beforeAll(async () => {
      vitest.stubEnv(
        'PIMIENTO_AMQP_URL',
        'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
      );

      loggerFixture = Symbol() as unknown as Logger;

      container = await buildProductAmqpContainer(loggerFixture);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should build the AMQP container module with listeners enabled, released failures and the products events serializers', () => {
      expect(
        amqpContainerModuleConstructorMock,
      ).toHaveBeenCalledExactlyOnceWith(loggerFixture, {
        handlerErrorOutcome: 'release',
        listenersEnabled: true,
        serializers: productsEventsSerializers,
      });
    });

    it('should bind the AMQP transport provider', () => {
      expect(
        container.get<TransportProvider<unknown>>(
          amqpTransportProviderIdentifier,
        ),
      ).toBe(transportProviderFake);
    });

    it('should initialize the AMQP transport provider with the handlers on the product queues', () => {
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
          address: '/queues/product.products.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: ProductsChangedAmqpHandler,
        },
        {
          address: '/queues/product.shipping-profiles.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: ShippingProfilesCreatedAmqpHandler,
        },
        {
          address: '/queues/product.shipping-profiles.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: ShippingProfilesDeletedAmqpHandler,
        },
        {
          address: '/queues/product.stores.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: StoresCreatedAmqpHandler,
        },
        {
          address: '/queues/product.stores.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: StoresDeletedAmqpHandler,
        },
        {
          address: '/queues/product.tax-classes.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: TaxClassesCreatedAmqpHandler,
        },
        {
          address: '/queues/product.tax-classes.events',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          handler: TaxClassesDeletedAmqpHandler,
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

    it.each<[string, Newable<object>]>([
      [
        'IndexedProductSynchronizationInputPort',
        IndexedProductSynchronizationInputPort,
      ],
      ['ProductsChangedAmqpHandler', ProductsChangedAmqpHandler],
      ['ShippingProfileEntityRefInputPort', ShippingProfileEntityRefInputPort],
      [
        'ShippingProfilesCreatedAmqpHandler',
        ShippingProfilesCreatedAmqpHandler,
      ],
      [
        'ShippingProfilesDeletedAmqpHandler',
        ShippingProfilesDeletedAmqpHandler,
      ],
      ['StoreEntityRefInputPort', StoreEntityRefInputPort],
      ['StoresCreatedAmqpHandler', StoresCreatedAmqpHandler],
      ['StoresDeletedAmqpHandler', StoresDeletedAmqpHandler],
      ['TaxClassEntityRefInputPort', TaxClassEntityRefInputPort],
      ['TaxClassesCreatedAmqpHandler', TaxClassesCreatedAmqpHandler],
      ['TaxClassesDeletedAmqpHandler', TaxClassesDeletedAmqpHandler],
    ])('should bind %s', (_: string, serviceType: Newable<object>) => {
      expect(container.get(serviceType)).toBeInstanceOf(serviceType);
    });
  });
});
