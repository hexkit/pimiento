import { InversifyHonoHttpAdapter } from '@inversifyjs/http-hono';
import { SwaggerUiProvider } from '@inversifyjs/http-open-api';
import { type Logger } from '@inversifyjs/logger';
import { OpenApiValidationPipe } from '@inversifyjs/open-api-validation/v3Dot1';
import { type MeterProvider } from '@opentelemetry/api';
import { httpOpenApiObject } from '@pimiento/backend-http';
import { meterProviderIdentifier } from '@pimiento/backend-metrics';
import { type Hono } from 'hono';
import { type Container } from 'inversify';

import { type HttpEnvironment } from '../env/application/models/HttpEnvironment.js';
import { buildHttpHonoApp } from '../http/adapter/hono/calculations/buildHttpHonoApp.js';
import { ProblemHttpErrorFilter } from '../problems/adapter/http/filters/ProblemHttpErrorFilter.js';

const DOCS_PATH: string = '/docs';
const DOCS_TITLE: string = 'Pimiento API';

export async function buildHttpApp(
  container: Container,
  httpEnvironment: HttpEnvironment,
  logger: Logger,
): Promise<Hono> {
  const swaggerUiProvider: SwaggerUiProvider = new SwaggerUiProvider({
    api: {
      openApiObject: structuredClone(httpOpenApiObject),
      path: DOCS_PATH,
    },
    ui: {
      title: DOCS_TITLE,
    },
  });

  swaggerUiProvider.provide(container);

  const meterProvider: MeterProvider = container.get(meterProviderIdentifier);

  const adapter: InversifyHonoHttpAdapter = new InversifyHonoHttpAdapter(
    container,
    {
      logger,
    },
    buildHttpHonoApp(httpEnvironment, logger, meterProvider),
  );

  adapter.useGlobalPipe(
    new OpenApiValidationPipe(swaggerUiProvider.openApiObject),
  );
  adapter.useGlobalFilters(ProblemHttpErrorFilter);

  return adapter.build();
}
