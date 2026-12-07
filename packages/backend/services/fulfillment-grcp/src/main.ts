import 'dotenv/config';
import 'reflect-metadata';

import { ConsoleLogger } from '@inversifyjs/logger';

import {
  type StartedFulfillmentGrpcServer,
  startFulfillmentGrpcServer,
} from './server/startFulfillmentGrpcServer.js';

async function main(): Promise<void> {
  const logger: ConsoleLogger = new ConsoleLogger();
  const started: StartedFulfillmentGrpcServer =
    await startFulfillmentGrpcServer();

  logger.info(
    `gRPC server is listening on ${started.host}:${started.port.toString()}`,
  );
}

await main();
