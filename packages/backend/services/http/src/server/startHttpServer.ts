import { once } from 'node:events';
import { type AddressInfo } from 'node:net';

import { serve, type ServerType } from '@hono/node-server';
import { type Logger } from '@inversifyjs/logger';
import {
  type Environment as MetricsEnvironment,
  EnvironmentService as MetricsEnvironmentService,
  PrometheusExporter,
} from '@pimiento/backend-metrics';
import { type Hono } from 'hono';
import { type Container } from 'inversify';

import { buildHttpContainer } from '../adapter/inversify/buildHttpContainer.js';
import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import { HttpEnvironmentService } from '../env/application/services/HttpEnvironmentService.js';
import { buildHttpApp } from './buildHttpApp.js';

export interface StartedHttpServer {
  host: string;
  metricsHost: string;
  metricsPort: number;
  port: number;
  server: ServerType;
}

export async function startHttpServer(
  logger: Logger,
): Promise<StartedHttpServer> {
  const container: Container = await buildHttpContainer(logger);

  const httpEnvironment: HttpEnvironment = container
    .get(HttpEnvironmentService)
    .get();
  const metricsEnvironment: MetricsEnvironment = container
    .get(MetricsEnvironmentService)
    .get();
  const app: Hono = await buildHttpApp(container, httpEnvironment, logger);

  await container.get(PrometheusExporter).startServer();

  const server: ServerType = serve({
    fetch: app.fetch,
    hostname: httpEnvironment.host,
    port: httpEnvironment.port,
  });

  await once(server, 'listening');

  return {
    host: httpEnvironment.host,
    metricsHost: metricsEnvironment.host,
    metricsPort: metricsEnvironment.port,
    port: (server.address() as AddressInfo).port,
    server,
  };
}
