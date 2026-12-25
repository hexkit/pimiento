import process from 'node:process';

import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedFulfillmentGrpcServer,
  startFulfillmentGrpcServer,
} from './server/startFulfillmentGrpcServer.js';

const LOGGER_CONTEXT: string = 'fulfillment-grpc';
const STOP_SIGNALS: readonly NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
const STOP_FAILURE_EXIT_CODE: number = 1;
const STOP_SUCCESS_EXIT_CODE: number = 0;

async function stopOnSignal(
  logger: ConsoleLogger,
  started: StartedFulfillmentGrpcServer,
  signal: NodeJS.Signals,
): Promise<void> {
  logger.info(`${signal} received: stopping the gRPC server`);

  try {
    await started.stop();
  } catch (error: unknown) {
    logger.error(`The gRPC server did not stop cleanly: ${String(error)}`);

    process.exit(STOP_FAILURE_EXIT_CODE);
  }

  logger.info('The gRPC server stopped');

  process.exit(STOP_SUCCESS_EXIT_CODE);
}

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedFulfillmentGrpcServer =
    await startFulfillmentGrpcServer(logger);

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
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
