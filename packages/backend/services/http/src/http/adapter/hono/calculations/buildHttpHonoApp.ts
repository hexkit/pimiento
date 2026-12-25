import { httpInstrumentationMiddleware } from '@hono/otel';
import { type Logger } from '@inversifyjs/logger';
import { type MeterProvider } from '@opentelemetry/api';
import { type Context, Hono, type MiddlewareHandler, type Next } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { routePath } from 'hono/route';

import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';
import { httpOperations } from '../data/httpOperations.js';
import { buildClientAddressMiddleware } from '../middlewares/buildClientAddressMiddleware.js';
import { buildQueryParametersMiddleware } from '../middlewares/buildQueryParametersMiddleware.js';
import { noBodyMiddleware } from '../middlewares/noBodyMiddleware.js';
import { queryStringMiddleware } from '../middlewares/queryStringMiddleware.js';
import { requestShapeMiddleware } from '../middlewares/requestShapeMiddleware.js';
import { securityHeadersMiddleware } from '../middlewares/securityHeadersMiddleware.js';
import { type HttpOperation } from '../models/HttpOperation.js';
import { matchesHttpPathPattern } from './matchesHttpPathPattern.js';

const ALLOWED_REQUEST_HEADERS: string[] = ['authorization', 'content-type'];
const ALLOW_HEADER_SEPARATOR: string = ', ';
const LAST_MATCHED_ROUTE_INDEX: number = -1;
const DEFAULT_MAX_BODY_BYTES: number = 16_384;
const PATH_PARAMETER_SEGMENT_PREFIX: string = '/:';
const PREFLIGHT_MAX_AGE_SECONDS: number = 600;

type MiddlewareContext = Parameters<MiddlewareHandler>[0];

export function buildHttpHonoApp(
  httpEnvironment: HttpEnvironment,
  logger: Logger,
  meterProvider: MeterProvider,
): Hono {
  const app: Hono = new Hono();
  const methodsByPath: ReadonlyMap<string, readonly string[]> =
    groupMethodsByPath(httpOperations);
  const clientAddressMiddleware: MiddlewareHandler =
    buildClientAddressMiddleware(
      httpEnvironment.trustProxyHops,
      httpEnvironment.forwardingSecrets,
    );

  app.use(
    httpInstrumentationMiddleware({
      disableTracing: true,
      // TODO: Remove this once https://github.com/honojs/middleware/issues/2319 is resolved
      getRoute: readLastMatchedRoutePath,
      meterProvider,
    }),
  );
  app.use(securityHeadersMiddleware);

  app.use(
    buildOperationPathCorsMiddleware(
      httpEnvironment.allowedOrigins,
      methodsByPath,
    ),
  );

  for (const operation of httpOperations) {
    if (operation.body) {
      app.on(
        operation.method,
        operation.path,
        buildBodyLimitMiddleware(
          operation.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES,
        ),
        requestShapeMiddleware,
        clientAddressMiddleware,
      );
    } else {
      app.on(
        operation.method,
        operation.path,
        operation.queryParameters === undefined &&
          operation.explodedQueryParameters === undefined
          ? queryStringMiddleware
          : buildQueryParametersMiddleware(
              operation.queryParameters ?? [],
              operation.explodedQueryParameters,
            ),
        ...(operation.refusesBody === true ? [noBodyMiddleware] : []),
        clientAddressMiddleware,
      );
    }
  }

  app.notFound((context: Context): Response => {
    const allowedMethods: readonly string[] | undefined = findByPathPattern(
      methodsByPath,
      context.req.path,
    );

    if (allowedMethods !== undefined) {
      return buildProblemResponse(context, 'method-not-allowed', {
        allow: allowedMethods.join(ALLOW_HEADER_SEPARATOR),
      });
    }

    return buildProblemResponse(context, 'not-found');
  });

  app.onError((error: Error, context: Context): Response => {
    logger.error(`Unexpected failure: ${error.stack ?? error.message}`);

    return buildProblemResponse(context, 'internal-error');
  });

  return app;
}

function buildAllowedOriginCorsMiddleware(
  allowedOrigins: readonly string[],
  allowedMethods: readonly string[],
): MiddlewareHandler {
  const allowedOriginSet: ReadonlySet<string> = new Set(allowedOrigins);
  const corsMiddleware: MiddlewareHandler = cors({
    allowHeaders: ALLOWED_REQUEST_HEADERS,
    allowMethods: [...allowedMethods],
    credentials: false,
    maxAge: PREFLIGHT_MAX_AGE_SECONDS,
    origin: [...allowedOrigins],
  });

  return async (
    context: MiddlewareContext,
    next: Next,
  ): Promise<Response | undefined> => {
    if (!allowedOriginSet.has(context.req.header('origin') ?? '')) {
      await next();

      return undefined;
    }

    return corsMiddleware(context, next) as Promise<Response | undefined>;
  };
}

function buildBodyLimitMiddleware(maxBodyBytes: number): MiddlewareHandler {
  return bodyLimit({
    maxSize: maxBodyBytes,
    onError: (context: Context): Response =>
      buildProblemResponse(context, 'payload-too-large'),
  });
}

function buildOperationPathCorsMiddleware(
  allowedOrigins: readonly string[],
  methodsByPath: ReadonlyMap<string, readonly string[]>,
): MiddlewareHandler {
  const corsMiddlewareByPath: ReadonlyMap<string, MiddlewareHandler> = new Map(
    [...methodsByPath].map(
      ([path, methods]: [string, readonly string[]]): [
        string,
        MiddlewareHandler,
      ] => [path, buildAllowedOriginCorsMiddleware(allowedOrigins, methods)],
    ),
  );

  return async (
    context: MiddlewareContext,
    next: Next,
  ): Promise<Response | undefined> => {
    const corsMiddleware: MiddlewareHandler | undefined = findByPathPattern(
      corsMiddlewareByPath,
      context.req.path,
    );

    if (corsMiddleware === undefined) {
      await next();

      return undefined;
    }

    return corsMiddleware(context, next) as Promise<Response | undefined>;
  };
}

function findByPathPattern<TValue>(
  valueByPathPattern: ReadonlyMap<string, TValue>,
  requestPath: string,
): TValue | undefined {
  for (const [pathPattern, value] of valueByPathPattern) {
    if (matchesHttpPathPattern(pathPattern, requestPath)) {
      return value;
    }
  }

  return undefined;
}

function groupMethodsByPath(
  operations: readonly HttpOperation[],
): ReadonlyMap<string, readonly string[]> {
  const methodsByPath: Map<string, string[]> = new Map();

  for (const operation of sortFixedPathsFirst(operations)) {
    methodsByPath.set(operation.path, [
      ...(methodsByPath.get(operation.path) ?? []),
      operation.method,
    ]);
  }

  return methodsByPath;
}

function hasPathParameter(path: string): boolean {
  return path.includes(PATH_PARAMETER_SEGMENT_PREFIX);
}

function readLastMatchedRoutePath(context: Context): string {
  return routePath(context, LAST_MATCHED_ROUTE_INDEX);
}

function sortFixedPathsFirst(
  operations: readonly HttpOperation[],
): HttpOperation[] {
  return [...operations].sort(
    (operation: HttpOperation, otherOperation: HttpOperation): number =>
      Number(hasPathParameter(operation.path)) -
      Number(hasPathParameter(otherOperation.path)),
  );
}
