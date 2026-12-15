import { once } from 'node:events';
import { type AddressInfo } from 'node:net';

import { serve, type ServerType } from '@hono/node-server';
import { type Logger } from '@inversifyjs/logger';
import { EnvironmentService } from '@pimiento/backend-auth-application';
import { EnvironmentService as MailEnvironmentService } from '@pimiento/backend-mail-application';
import { EnvironmentService as StoreEnvironmentService } from '@pimiento/backend-store-application';
import { type Hono } from 'hono';
import { type Container } from 'inversify';

import { buildHttpContainer } from '../adapter/inversify/buildHttpContainer.js';
import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../env/application/services/HttpEnvironmentService.js';
import { buildHttpApp } from './buildHttpApp.js';

export interface StartedHttpServer {
  host: string;
  port: number;
  server: ServerType;
}

export async function startHttpServer(
  logger: Logger,
): Promise<StartedHttpServer> {
  const container: Container = await buildHttpContainer(logger);

  container.get(EnvironmentService).get();
  container.get(MailEnvironmentService).get();
  container.get(StoreEnvironmentService).get();

  const httpEnvironment: HttpEnvironment = container
    .get(HttpEnvironmentService)
    .get();
  const app: Hono = await buildHttpApp(container, httpEnvironment, logger);
  const server: ServerType = serve({
    fetch: app.fetch,
    hostname: httpEnvironment.host,
    port: httpEnvironment.port,
  });

  await once(server, 'listening');

  return {
    host: httpEnvironment.host,
    port: (server.address() as AddressInfo).port,
    server,
  };
}
