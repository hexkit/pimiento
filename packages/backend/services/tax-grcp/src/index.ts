import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedTaxGrpcServer,
  startTaxGrpcServer,
} from './server/startTaxGrpcServer.js';

const LOGGER_CONTEXT: string = 'tax-grpc';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedTaxGrpcServer = await startTaxGrpcServer(logger);

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );
}

await main();
