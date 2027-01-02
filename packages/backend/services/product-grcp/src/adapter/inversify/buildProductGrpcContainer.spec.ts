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
import { productsEventsSerializers } from '@pimiento/backend-product-events';
import {
  type Container,
  type ContainerModuleLoadOptions,
  type Newable,
} from 'inversify';

import { ProductGrpcEnvironmentService } from '../../env/application/services/ProductGrpcEnvironmentService.js';
import { ProductGrpcErrorFilter } from '../../errors/adapter/grpc/filters/ProductGrpcErrorFilter.js';
import { IndexedProductGrpcService } from '../../indexedProducts/adapter/grpc/services/IndexedProductGrpcService.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { ProductCategoryGrpcService } from '../../productCategories/adapter/grpc/services/ProductCategoryGrpcService.js';
import { ProductOptionGrpcService } from '../../productOptions/adapter/grpc/services/ProductOptionGrpcService.js';
import { ProductGrpcService } from '../../products/adapter/grpc/services/ProductGrpcService.js';
import { ProductTagGrpcService } from '../../productTags/adapter/grpc/services/ProductTagGrpcService.js';
import { ProductTypeGrpcService } from '../../productTypes/adapter/grpc/services/ProductTypeGrpcService.js';
import { ProductVariantGrpcService } from '../../productVariants/adapter/grpc/services/ProductVariantGrpcService.js';
import { PublishedProductGrpcService } from '../../publishedProducts/adapter/grpc/services/PublishedProductGrpcService.js';
import { PublishedProductVariantGrpcService } from '../../publishedProducts/adapter/grpc/services/PublishedProductVariantGrpcService.js';
import { buildProductGrpcContainer } from './buildProductGrpcContainer.js';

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

describe(buildProductGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      vitest.stubEnv(
        'PIMIENTO_AMQP_URL',
        'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
      );

      loggerFixture = Symbol() as unknown as Logger;

      container = await buildProductGrpcContainer(loggerFixture);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should bind ProductGrpcEnvironmentService as a singleton', () => {
      const firstBinding: ProductGrpcEnvironmentService = container.get(
        ProductGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(ProductGrpcEnvironmentService);
      expect(container.get(ProductGrpcEnvironmentService)).toBe(firstBinding);
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should build the AMQP container module with the logger and the products events serializers', () => {
      expect(
        amqpContainerModuleConstructorMock,
      ).toHaveBeenCalledExactlyOnceWith(loggerFixture, {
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

    it('should initialize the AMQP transport provider with the products events routes', () => {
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
          address: '/exchanges/products.events/product.products.created',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'product.products.created',
        },
        {
          address: '/exchanges/products.events/product.products.deleted',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'product.products.deleted',
        },
        {
          address: '/exchanges/products.events/product.products.updated',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'product.products.updated',
        },
      ]);
    });

    it.each<[string, Newable<object>]>([
      ['IndexedProductGrpcService', IndexedProductGrpcService],
      ['ProductCategoryGrpcService', ProductCategoryGrpcService],
      ['ProductOptionGrpcService', ProductOptionGrpcService],
      ['ProductGrpcErrorFilter', ProductGrpcErrorFilter],
      ['ProductGrpcService', ProductGrpcService],
      ['ProductTagGrpcService', ProductTagGrpcService],
      ['ProductTypeGrpcService', ProductTypeGrpcService],
      ['ProductVariantGrpcService', ProductVariantGrpcService],
      ['PublishedProductGrpcService', PublishedProductGrpcService],
      [
        'PublishedProductVariantGrpcService',
        PublishedProductVariantGrpcService,
      ],
    ])(
      'should bind %s as a singleton',
      (_: string, serviceType: Newable<object>) => {
        const firstBinding: object = container.get(serviceType);

        expect(firstBinding).toBeInstanceOf(serviceType);
        expect(container.get(serviceType)).toBe(firstBinding);
      },
    );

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
