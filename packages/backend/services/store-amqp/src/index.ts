import process from 'node:process';

import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedStoreAmqpListener,
  startStoreAmqpListener,
} from './server/startStoreAmqpListener.js';

const LOGGER_CONTEXT: string = 'store-amqp';
const STOP_SIGNALS: readonly NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
const STOP_FAILURE_EXIT_CODE: number = 1;
const STOP_SUCCESS_EXIT_CODE: number = 0;

async function stopOnSignal(
  logger: ConsoleLogger,
  started: StartedStoreAmqpListener,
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
  const started: StartedStoreAmqpListener =
    await startStoreAmqpListener(logger);

  logger.info('AMQP listener is consuming /queues/store.users.events');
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
