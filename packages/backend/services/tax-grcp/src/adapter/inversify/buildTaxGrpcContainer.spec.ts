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
import { taxClassesEventsSerializers } from '@pimiento/backend-tax-events';
import { type Container, type ContainerModuleLoadOptions } from 'inversify';

import { TaxGrpcEnvironmentService } from '../../env/application/services/TaxGrpcEnvironmentService.js';
import { TaxGrpcErrorFilter } from '../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { TaxCalculationGrpcService } from '../../taxCalculations/adapter/grpc/services/TaxCalculationGrpcService.js';
import { TaxClassGrpcService } from '../../taxClasses/adapter/grpc/services/TaxClassGrpcService.js';
import { TaxGrpcService } from '../../taxes/adapter/grpc/services/TaxGrpcService.js';
import { TaxRequirementGrpcService } from '../../taxRequirements/adapter/grpc/services/TaxRequirementGrpcService.js';
import { TaxRuleGrpcService } from '../../taxRules/adapter/grpc/services/TaxRuleGrpcService.js';
import { TaxZoneGrpcService } from '../../taxZones/adapter/grpc/services/TaxZoneGrpcService.js';
import { buildTaxGrpcContainer } from './buildTaxGrpcContainer.js';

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

describe(buildTaxGrpcContainer, () => {
  describe('when called', () => {
    let container: Container;
    let loggerFixture: Logger;

    beforeAll(async () => {
      vitest.stubEnv(
        'PIMIENTO_AMQP_URL',
        'amqp://pimiento:pimiento@127.0.0.1:5672/pimiento',
      );

      loggerFixture = Symbol() as unknown as Logger;

      container = await buildTaxGrpcContainer(loggerFixture);
    });

    afterAll(async () => {
      vitest.unstubAllEnvs();

      await container.unbindAllAsync();
    });

    it('should bind TaxGrpcEnvironmentService as a singleton', () => {
      const firstBinding: TaxGrpcEnvironmentService = container.get(
        TaxGrpcEnvironmentService,
      );

      expect(firstBinding).toBeInstanceOf(TaxGrpcEnvironmentService);
      expect(container.get(TaxGrpcEnvironmentService)).toBe(firstBinding);
    });

    it('should bind the logger', () => {
      expect(container.get(loggerServiceIdentifier)).toBe(loggerFixture);
    });

    it('should build the AMQP container module with the logger and the tax classes events serializers', () => {
      expect(
        amqpContainerModuleConstructorMock,
      ).toHaveBeenCalledExactlyOnceWith(loggerFixture, {
        serializers: taxClassesEventsSerializers,
      });
    });

    it('should bind the AMQP transport provider', () => {
      expect(
        container.get<TransportProvider<unknown>>(
          amqpTransportProviderIdentifier,
        ),
      ).toBe(transportProviderFake);
    });

    it('should initialize the AMQP transport provider with the tax classes events routes', () => {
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
          address: '/exchanges/tax-classes.events/tax.tax-classes.created',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'tax.tax-classes.created',
        },
        {
          address: '/exchanges/tax-classes.events/tax.tax-classes.deleted',
          connectionIdentifier: Symbol.for('@pimiento/backend-amqp/connection'),
          messageIdentifier: 'tax.tax-classes.deleted',
        },
      ]);
    });

    it('should bind TaxGrpcErrorFilter as a singleton', () => {
      const firstBinding: TaxGrpcErrorFilter =
        container.get(TaxGrpcErrorFilter);

      expect(firstBinding).toBeInstanceOf(TaxGrpcErrorFilter);
      expect(container.get(TaxGrpcErrorFilter)).toBe(firstBinding);
    });

    it('should bind TaxCalculationGrpcService as a singleton', () => {
      const firstBinding: TaxCalculationGrpcService = container.get(
        TaxCalculationGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(TaxCalculationGrpcService);
      expect(container.get(TaxCalculationGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxClassGrpcService as a singleton', () => {
      const firstBinding: TaxClassGrpcService =
        container.get(TaxClassGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxClassGrpcService);
      expect(container.get(TaxClassGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxGrpcService as a singleton', () => {
      const firstBinding: TaxGrpcService = container.get(TaxGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxGrpcService);
      expect(container.get(TaxGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxRequirementGrpcService as a singleton', () => {
      const firstBinding: TaxRequirementGrpcService = container.get(
        TaxRequirementGrpcService,
      );

      expect(firstBinding).toBeInstanceOf(TaxRequirementGrpcService);
      expect(container.get(TaxRequirementGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxRuleGrpcService as a singleton', () => {
      const firstBinding: TaxRuleGrpcService =
        container.get(TaxRuleGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxRuleGrpcService);
      expect(container.get(TaxRuleGrpcService)).toBe(firstBinding);
    });

    it('should bind TaxZoneGrpcService as a singleton', () => {
      const firstBinding: TaxZoneGrpcService =
        container.get(TaxZoneGrpcService);

      expect(firstBinding).toBeInstanceOf(TaxZoneGrpcService);
      expect(container.get(TaxZoneGrpcService)).toBe(firstBinding);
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
