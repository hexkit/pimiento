import {
  type Amqp1Dot0ConnectionConfig,
  type Amqp1Dot0SendFailure,
  Amqp1Dot0TransportProvider,
  type Amqp1Dot0TransportProviderOptions,
} from '@inversifyjs/framework-cqrs-amqp/v1Dot0';
import { type Logger } from '@inversifyjs/logger';
import { ContainerModule, type ContainerModuleLoadOptions } from 'inversify';

import { EnvironmentService } from '../../../../env/application/services/EnvironmentService.js';
import { AmqpConnectionOptionsBuilder } from '../../rhea/builders/AmqpConnectionOptionsBuilder.js';
import { sendFailureLogMessage } from '../../rhea/calculations/sendFailureLogMessage.js';
import { amqpConnectionIdentifier } from '../models/amqpConnectionIdentifier.js';
import { type AmqpContainerModuleOptions } from '../models/AmqpContainerModuleOptions.js';
import { amqpTransportProviderIdentifier } from '../models/amqpTransportProviderIdentifier.js';

const DRAIN_TIMEOUT_MILLISECONDS: number = 10000;
const MAX_ELAPSED_RETRY_MILLISECONDS: number = 60000;
const SEND_TIMEOUT_MILLISECONDS: number = 5000;

const amqpConnectionOptionsBuilder: AmqpConnectionOptionsBuilder =
  new AmqpConnectionOptionsBuilder();

function buildConnectionConfig(
  environmentService: EnvironmentService,
  options: AmqpContainerModuleOptions,
): Amqp1Dot0ConnectionConfig {
  return {
    connectionOptions: amqpConnectionOptionsBuilder.build(
      environmentService.get().url,
    ),
    identifier: amqpConnectionIdentifier,
    ...(options.receiverOptions === undefined
      ? {}
      : { receiverOptions: options.receiverOptions }),
    ...(options.serializers === undefined
      ? {}
      : { serializers: options.serializers }),
  };
}

function buildTransportProviderOptions(
  environmentService: EnvironmentService,
  logger: Logger,
  options: AmqpContainerModuleOptions,
): Amqp1Dot0TransportProviderOptions {
  return {
    connections: [buildConnectionConfig(environmentService, options)],
    ...(options.handlerErrorOutcome === undefined
      ? {}
      : { handlerErrorOutcome: options.handlerErrorOutcome }),
    listenersEnabled: options.listenersEnabled ?? false,
    logger,
    onSendFailure: (failure: Amqp1Dot0SendFailure): void => {
      logger.error(sendFailureLogMessage(failure));
    },
    sendRetry: { maxElapsedTime: MAX_ELAPSED_RETRY_MILLISECONDS },
    sendTimeout: SEND_TIMEOUT_MILLISECONDS,
  };
}

export class AmqpContainerModule extends ContainerModule {
  constructor(logger: Logger, moduleOptions: AmqpContainerModuleOptions = {}) {
    super((options: ContainerModuleLoadOptions) => {
      options
        .bind(amqpTransportProviderIdentifier)
        .toResolvedValue(
          (
            environmentService: EnvironmentService,
          ): Amqp1Dot0TransportProvider =>
            new Amqp1Dot0TransportProvider(
              buildTransportProviderOptions(
                environmentService,
                logger,
                moduleOptions,
              ),
            ),
          [EnvironmentService],
        )
        .inSingletonScope()
        .onDeactivation(
          async (
            transportProvider: Amqp1Dot0TransportProvider,
          ): Promise<void> => {
            await transportProvider.close({
              drainTimeout: DRAIN_TIMEOUT_MILLISECONDS,
            });
          },
        );
    });
  }
}
