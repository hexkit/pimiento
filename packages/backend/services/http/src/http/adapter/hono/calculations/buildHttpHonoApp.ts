import { type Logger } from '@inversifyjs/logger';
import { type Context, Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';

import { type HttpEnvironment } from '../../../../env/application/models/HttpEnvironment.js';
import { buildProblemResponse } from '../../../../problems/adapter/hono/calculations/buildProblemResponse.js';
import { authHttpOperationPaths } from '../data/authHttpOperationPaths.js';
import { buildClientAddressMiddleware } from '../middlewares/buildClientAddressMiddleware.js';
import { requestShapeMiddleware } from '../middlewares/requestShapeMiddleware.js';
import { securityHeadersMiddleware } from '../middlewares/securityHeadersMiddleware.js';

const MAX_BODY_BYTES: number = 16_384;
const PREFLIGHT_MAX_AGE_SECONDS: number = 600;
const OPERATION_METHOD: string = 'POST';

export function buildHttpHonoApp(
  httpEnvironment: HttpEnvironment,
  logger: Logger,
): Hono {
  const app: Hono = new Hono();

  app.use(securityHeadersMiddleware);
  app.use(
    cors({
      allowHeaders: ['Content-Type'],
      allowMethods: [OPERATION_METHOD],
      credentials: false,
      maxAge: PREFLIGHT_MAX_AGE_SECONDS,
      origin: [...httpEnvironment.allowedOrigins],
    }),
  );
  app.use(
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: (context: Context): Response =>
        buildProblemResponse(context, 'payload-too-large'),
    }),
  );
  app.on(
    OPERATION_METHOD,
    [...authHttpOperationPaths],
    requestShapeMiddleware,
    buildClientAddressMiddleware(httpEnvironment.trustProxyHops),
  );

  app.notFound((context: Context): Response => {
    if (authHttpOperationPaths.includes(context.req.path)) {
      return buildProblemResponse(context, 'method-not-allowed', {
        Allow: OPERATION_METHOD,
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
