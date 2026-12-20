import { type ServiceError, status } from '@grpc/grpc-js';
import { CatchError } from '@inversifyjs/http-core';
import { type HonoErrorFilter } from '@inversifyjs/http-hono';
import { type Logger } from '@inversifyjs/logger';
import { InversifyOpenApiValidationError } from '@inversifyjs/open-api-validation';
import {
  type GrpcErrorDetails,
  isGrpcServiceError,
  readGrpcErrorDetails,
} from '@pimiento/backend-grpc';
import { type ProblemCode } from '@pimiento/backend-http';
import { type Context, type HonoRequest } from 'hono';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';
import { ProblemError } from '../../../application/models/ProblemError.js';
import { findGrpcProblemCode } from '../../grpc/calculations/findGrpcProblemCode.js';
import { buildProblemResponse } from '../../hono/calculations/buildProblemResponse.js';

const BEARER_AUTHENTICATION_SCHEME: string = 'Bearer';
const RETRY_AFTER_HEADER: string = 'retry-after';
const WWW_AUTHENTICATE_HEADER: string = 'www-authenticate';

const TRANSIENT_GRPC_STATUSES: ReadonlySet<status> = new Set<status>([
  status.DEADLINE_EXCEEDED,
  status.UNAVAILABLE,
]);

@CatchError()
export class ProblemHttpErrorFilter implements HonoErrorFilter {
  readonly #logger: Logger;

  constructor(
    @inject(loggerServiceIdentifier)
    logger: Logger,
  ) {
    this.#logger = logger;
  }

  public catch(
    error: unknown,
    _request: HonoRequest,
    context: Context,
  ): Response {
    if (ProblemError.is(error)) {
      return buildProblemResponse(context, error.code);
    }

    if (isGrpcServiceError(error)) {
      return this.#catchGrpcServiceError(error, context);
    }

    if (InversifyOpenApiValidationError.is(error)) {
      return buildProblemResponse(context, 'invalid-request');
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return buildProblemResponse(context, 'internal-error');
  }

  #buildHeaders(
    code: ProblemCode,
    retryAfterSeconds: number | undefined,
  ): Record<string, string> {
    return {
      ...(code === 'authentication-required'
        ? { [WWW_AUTHENTICATE_HEADER]: BEARER_AUTHENTICATION_SCHEME }
        : {}),
      ...(retryAfterSeconds === undefined
        ? {}
        : { [RETRY_AFTER_HEADER]: retryAfterSeconds.toString() }),
    };
  }

  #catchGrpcServiceError(error: ServiceError, context: Context): Response {
    const details: GrpcErrorDetails | undefined = readGrpcErrorDetails(
      error.metadata,
    );
    const code: ProblemCode | undefined =
      details === undefined ? undefined : findGrpcProblemCode(details);

    if (details !== undefined && code !== undefined) {
      return buildProblemResponse(
        context,
        code,
        this.#buildHeaders(code, details.retryAfterSeconds),
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return buildProblemResponse(
      context,
      TRANSIENT_GRPC_STATUSES.has(error.code)
        ? 'service-unavailable'
        : 'internal-error',
    );
  }

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }
}
