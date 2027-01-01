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
import { shippingProfilesEventsSerializers } from '@pimiento/backend-fulfillment-events';
import { type Container, type ContainerModuleLoadOptions } from 'inversify';

import { FulfillmentGrpcEnvironmentService } from '../../env/application/services/FulfillmentGrpcEnvironmentService.js';
import { FulfillmentSetGrpcService } from '../../fulfillmentSets/adapter/grpc/services/FulfillmentSetGrpcService.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { GeoZoneGrpcService } from '../../serviceZones/adapter/grpc/services/GeoZoneGrpcService.js';
import { ServiceZoneGrpcService } from '../../serviceZones/adapter/grpc/services/ServiceZoneGrpcService.js';
import { ShippingOptionGrpcService } from '../../shippingOptions/adapter/grpc/services/ShippingOptionGrpcService.js';
import { ShippingProfileGrpcService } from '../../shippingProfiles/adapter/grpc/services/ShippingProfileGrpcService.js';
import { StockLocationGrpcService } from '../../stockLocations/adapter/grpc/services/StockLocationGrpcService.js';
import { buildFulfillmentGrpcContainer } from './buildFulfillmentGrpcContainer.js';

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

describe(buildFulfillmentGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      vitest.stubEnv(
        'PIMIENTO_AMQP_URL',
        'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
      );

      loggerFixture = Symbol() as unknown as Logger;

      container = await buildFulfillmentGrpcContainer(loggerFixture);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should bind FulfillmentGrpcEnvironmentService as a singleton', () => {
      const firstBinding: FulfillmentGrpcEnvironmentService = container.get(
        FulfillmentGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(FulfillmentGrpcEnvironmentService);
      expect(container.get(FulfillmentGrpcEnvironmentService)).toBe(
        firstBinding,
      );
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should build the AMQP container module with the logger and the shipping profiles events serializers', () => {
      expect(
        amqpContainerModuleConstructorMock,
      ).toHaveBeenCalledExactlyOnceWith(loggerFixture, {
        serializers: shippingProfilesEventsSerializers,
      });
    });

    it('should bind the AMQP transport provider', () => {
      expect(
        container.get<TransportProvider<unknown>>(
          amqpTransportProviderIdentifier,
        ),
      ).toBe(transportProviderFake);
    });

    it('should initialize the AMQP transport provider with the shipping profiles events routes', () => {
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
          address:
            '/exchanges/shipping-profiles.events/fulfillment.shipping-profiles.created',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'fulfillment.shipping-profiles.created',
        },
        {
          address:
            '/exchanges/shipping-profiles.events/fulfillment.shipping-profiles.deleted',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'fulfillment.shipping-profiles.deleted',
        },
      ]);
    });

    it('should bind FulfillmentSetGrpcService as a singleton', () => {
      const firstBinding: FulfillmentSetGrpcService = container.get(
        FulfillmentSetGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(FulfillmentSetGrpcService);
      expect(container.get(FulfillmentSetGrpcService)).toBe(firstBinding);
    });

    it('should bind GeoZoneGrpcService as a singleton', () => {
      const firstBinding: GeoZoneGrpcService =
        container.get(GeoZoneGrpcService);

      expect(firstBinding).toBeInstanceOf(GeoZoneGrpcService);
      expect(container.get(GeoZoneGrpcService)).toBe(firstBinding);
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

    it('should bind ShippingOptionGrpcService as a singleton', () => {
      const firstBinding: ShippingOptionGrpcService = container.get(
        ShippingOptionGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(ShippingOptionGrpcService);
      expect(container.get(ShippingOptionGrpcService)).toBe(firstBinding);
    });

    it('should bind ShippingProfileGrpcService as a singleton', () => {
      const firstBinding: ShippingProfileGrpcService = container.get(
        ShippingProfileGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(ShippingProfileGrpcService);
      expect(container.get(ShippingProfileGrpcService)).toBe(firstBinding);
    });

    it('should bind StockLocationGrpcService as a singleton', () => {
      const firstBinding: StockLocationGrpcService = container.get(
        StockLocationGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(StockLocationGrpcService);
      expect(container.get(StockLocationGrpcService)).toBe(firstBinding);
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
