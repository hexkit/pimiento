import 'reflect-metadata';

import {
  ConfigContainerModule,
  firstPresent,
  processEnv,
} from '@inversifyjs/config';
import { envFile } from '@inversifyjs/config-dotenv';
import {
  type CommandBus,
  CqrsProvider,
  type EventBus,
  type QueryBus,
} from '@inversifyjs/framework-cqrs';
import { type Logger } from '@inversifyjs/logger';
import {
  AmqpContainerModule,
  EnvContainerModule as AmqpEnvContainerModule,
  amqpTransportProviderIdentifier,
} from '@pimiento/backend-amqp';
import {
  commandBusIdentifier,
  eventBusIdentifier,
  queryBusIdentifier,
} from '@pimiento/backend-common';
import {
  EnvContainerModule as MetricsEnvContainerModule,
  MetricsPrometheusContainerModule,
} from '@pimiento/backend-metrics';
import {
  EnvContainerModule,
  StoreDirectoryContainerModule,
  StoreEntityRefContainerModule,
  TaxCalculationContainerModule,
  TaxClassContainerModule,
  TaxClassRemovalContainerModule,
  TaxContainerModule,
  TaxPrismaContainerModule,
  TaxRequirementContainerModule,
  TaxRuleContainerModule,
  TaxScheduleContainerModule,
  TaxZoneContainerModule,
  UuidContainerModule,
} from '@pimiento/backend-tax-application';
import { taxClassesEventsSerializers } from '@pimiento/backend-tax-events';
import { Container } from 'inversify';

import { TaxGrpcEnvContainerModule } from '../../env/adapter/inversify/modules/TaxGrpcEnvContainerModule.js';
import { ErrorGrpcContainerModule } from '../../errors/adapter/inversify/modules/ErrorGrpcContainerModule.js';
import { loggerServiceIdentifier } from '../../logger/application/ports/loggerServiceIdentifier.js';
import { TaxCalculationGrpcContainerModule } from '../../taxCalculations/adapter/inversify/modules/TaxCalculationGrpcContainerModule.js';
import { TaxClassGrpcContainerModule } from '../../taxClasses/adapter/inversify/modules/TaxClassGrpcContainerModule.js';
import { TaxGrpcContainerModule } from '../../taxes/adapter/inversify/modules/TaxGrpcContainerModule.js';
import { TaxRequirementGrpcContainerModule } from '../../taxRequirements/adapter/inversify/modules/TaxRequirementGrpcContainerModule.js';
import { TaxRuleGrpcContainerModule } from '../../taxRules/adapter/inversify/modules/TaxRuleGrpcContainerModule.js';
import { TaxZoneGrpcContainerModule } from '../../taxZones/adapter/inversify/modules/TaxZoneGrpcContainerModule.js';

const METRICS_SERVICE_NAME: string = 'tax-grpc';

const PROCESS_ENVIRONMENT_NAMES: readonly string[] = [
  'PIMIENTO_AMQP_URL',
  'PIMIENTO_METRICS_HOST',
  'PIMIENTO_METRICS_PORT',
  'PIMIENTO_TAX_DATABASE_URL',
  'PIMIENTO_TAX_GRPC_HOST',
  'PIMIENTO_TAX_GRPC_PORT',
  'PIMIENTO_TAX_STORE_GRPC_ADDRESS',
];

export async function buildTaxGrpcContainer(
  logger: Logger,
): Promise<Container> {
  const container: Container = new Container();

  container.bind(loggerServiceIdentifier).toConstantValue(logger);

  await container.loadAsync(
    ConfigContainerModule.fromOptions({
      source: firstPresent([
        envFile(),
        processEnv({ pick: [...PROCESS_ENVIRONMENT_NAMES] }),
      ]),
    }),
    new EnvContainerModule(),
    new TaxGrpcEnvContainerModule(),
    new StoreDirectoryContainerModule(),
    new StoreEntityRefContainerModule(),
    new TaxCalculationContainerModule(),
    new TaxClassContainerModule(),
    new TaxClassRemovalContainerModule(),
    new TaxContainerModule(),
    new TaxPrismaContainerModule(),
    new TaxRequirementContainerModule(),
    new TaxRuleContainerModule(),
    new TaxScheduleContainerModule(),
    new TaxZoneContainerModule(),
    new UuidContainerModule(),
    new MetricsEnvContainerModule(),
    new MetricsPrometheusContainerModule({
      serviceName: METRICS_SERVICE_NAME,
    }),
    new AmqpEnvContainerModule(),
    new AmqpContainerModule(logger, {
      serializers: taxClassesEventsSerializers,
    }),
  );

  const provider: CqrsProvider = new CqrsProvider(
    [container.get(amqpTransportProviderIdentifier)],
    {
      logger: false,
    },
  );

  await provider.provide(container);

  const commandBus: CommandBus = provider.getCommandBus();
  const eventBus: EventBus = provider.getEventBus();
  const queryBus: QueryBus = provider.getQueryBus();

  container.bind(commandBusIdentifier).toConstantValue(commandBus);
  container.bind(eventBusIdentifier).toConstantValue(eventBus);
  container.bind(queryBusIdentifier).toConstantValue(queryBus);

  await container.loadAsync(
    new ErrorGrpcContainerModule(),
    new TaxCalculationGrpcContainerModule(),
    new TaxClassGrpcContainerModule(),
    new TaxGrpcContainerModule(),
    new TaxRequirementGrpcContainerModule(),
    new TaxRuleGrpcContainerModule(),
    new TaxZoneGrpcContainerModule(),
  );

  return container;
}
