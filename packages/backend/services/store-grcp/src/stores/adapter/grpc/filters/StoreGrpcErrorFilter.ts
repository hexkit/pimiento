import 'reflect-metadata';

import {
  CatchError,
  type ErrorFilter,
  GrpcError,
  GrpcStatusCode,
  InternalGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import {
  StoreInvalidError,
  StoreNameAlreadyUsedError,
  StoreNotFoundError,
  StorePersistenceUnavailableError,
  StoreSearchQueryInvalidError,
  UserDirectoryUnavailableError,
  UserNotFoundError,
} from '@pimiento/backend-store-application';
import {
  storeErrorDomain,
  StoreErrorReason,
} from '@pimiento/backend-store-store-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

@CatchError()
export class StoreGrpcErrorFilter implements ErrorFilter {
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
    reason: StoreErrorReason,
  ): GrpcError {
    return new GrpcError(
      code,
      details,
      undefined,
      buildGrpcErrorMetadata(code, details, {
        domain: storeErrorDomain,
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
    if (StoreInvalidError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid store',
        StoreErrorReason.INVALID_STORE,
      );
    }

    if (StoreSearchQueryInvalidError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid store query',
        StoreErrorReason.INVALID_STORE_QUERY,
      );
    }

    if (StoreNotFoundError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        StoreErrorReason.STORE_NOT_FOUND,
      );
    }

    if (StoreNameAlreadyUsedError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.ALREADY_EXISTS,
        'store name already used',
        StoreErrorReason.STORE_NAME_ALREADY_USED,
      );
    }

    if (StorePersistenceUnavailableError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.UNAVAILABLE,
        'store database unavailable',
        StoreErrorReason.STORE_DATABASE_UNAVAILABLE,
      );
    }

    if (UserNotFoundError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.NOT_FOUND,
        'user not found',
        StoreErrorReason.USER_NOT_FOUND,
      );
    }

    if (UserDirectoryUnavailableError.is(error)) {
      return this.#buildReasonedGrpcError(
        GrpcStatusCode.UNAVAILABLE,
        'user directory unavailable',
        StoreErrorReason.USER_DIRECTORY_UNAVAILABLE,
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}
