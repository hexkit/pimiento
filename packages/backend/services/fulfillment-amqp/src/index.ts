import process from 'node:process';

import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedFulfillmentAmqpListener,
  startFulfillmentAmqpListener,
} from './server/startFulfillmentAmqpListener.js';

const LOGGER_CONTEXT: string = 'fulfillment-amqp';
const STOP_SIGNALS: readonly NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
const STOP_FAILURE_EXIT_CODE: number = 1;
const STOP_SUCCESS_EXIT_CODE: number = 0;

async function stopOnSignal(
  logger: ConsoleLogger,
  started: StartedFulfillmentAmqpListener,
  signal: NodeJS.Signals,
): Promise<void> {
  logger.info(`${signal} received: stopping the AMQP listener`);

  try {
    await started.stop();
  } catch (error: unknown) {
    logger.error(`The AMQP listener did not stop cleanly: ${String(error)}`);

    process.exit(STOP_FAILURE_EXIT_CODE);
  }

  logger.info('The AMQP listener stopped');

  process.exit(STOP_SUCCESS_EXIT_CODE);
}

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedFulfillmentAmqpListener =
    await startFulfillmentAmqpListener(logger);

  logger.info('AMQP listener is consuming /queues/fulfillment.stores.events');
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );

  let stopping: Promise<void> | undefined;

  for (const signal of STOP_SIGNALS) {
    process.on(signal, (): void => {
      stopping ??= stopOnSignal(logger, started, signal);
    });
  }
}

await main();
