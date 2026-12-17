import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedFulfillmentGrpcServer,
  startFulfillmentGrpcServer,
} from './server/startFulfillmentGrpcServer.js';

const LOGGER_CONTEXT: string = 'fulfillment-grpc';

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
}

await main();
