import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedHttpServer,
  startHttpServer,
} from './server/startHttpServer.js';

const LOGGER_CONTEXT: string = 'http';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger(LOGGER_CONTEXT);
  const started: StartedHttpServer = await startHttpServer(logger);

  logger.info(
    `HTTP server is listening on ${started.host}:${started.port.toString()}`,
  );
  logger.info(
    `Metrics are served on ${started.metricsHost}:${started.metricsPort.toString()}`,
  );
}

await main();
