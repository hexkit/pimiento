import 'reflect-metadata';

import {
  CatchError,
  type ErrorFilter,
  GrpcError,
  GrpcStatusCode,
  InternalGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import {
  FulfillmentSetPersistenceUnavailableError,
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
} from '@pimiento/backend-fulfillment-application';
import {
  fulfillmentSetErrorDomain,
  FulfillmentSetErrorReason,
} from '@pimiento/backend-fulfillment-fulfillment-set-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

@CatchError()
export class FulfillmentSetGrpcErrorFilter implements ErrorFilter {
  readonly #logger: Logger;

  constructor(
    @inject(loggerServiceIdentifier)
    logger: Logger,
  ) {
    this.#logger = logger;
  }

  public catch(error: unknown): never {
    throw this.#toGrpcError(error);
  }

  #buildReasonedGrpcError(
    code: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
    details: string,
    reason: FulfillmentSetErrorReason,
  ): GrpcError {
    return new GrpcError(
      code,
      details,
      undefined,
      buildGrpcErrorMetadata(code, details, {
        domain: fulfillmentSetErrorDomain,
        reason,
      }),
    );
  }

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  #toGrpcError(error: unknown): GrpcError {
    if (StoreNotFoundError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        FulfillmentSetErrorReason.STORE_NOT_FOUND,
      );
    }

    if (StoreDirectoryUnavailableError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.UNAVAILABLE,
        'store directory unavailable',
        FulfillmentSetErrorReason.STORE_DIRECTORY_UNAVAILABLE,
      );
    }

    if (
      FulfillmentSetPersistenceUnavailableError.is(error) ||
      StoreEntityRefPersistenceUnavailableError.is(error)
    ) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.UNAVAILABLE,
        'fulfillment database unavailable',
        FulfillmentSetErrorReason.FULFILLMENT_DATABASE_UNAVAILABLE,
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}
