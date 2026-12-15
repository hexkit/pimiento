import 'reflect-metadata';

import {
  AlreadyExistsGrpcError,
  CatchError,
  type ErrorFilter,
  type GrpcError,
  InternalGrpcError,
  InvalidArgumentGrpcError,
  NotFoundGrpcError,
  UnavailableGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import {
  StoreInvalidError,
  StoreNameAlreadyUsedError,
  StoreNotFoundError,
  StorePersistenceUnavailableError,
} from '@pimiento/backend-store-application';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

@CatchError()
export class StoreGrpcErrorFilter implements ErrorFilter {
  constructor(
    @inject(loggerServiceIdentifier)
    private readonly logger: Logger,
  ) {}

  public catch(error: unknown): never {
    throw this.#toGrpcError(error);
  }

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  #toGrpcError(error: unknown): GrpcError {
    if (error instanceof StoreInvalidError) {
      return new InvalidArgumentGrpcError('invalid store');
    }

    if (error instanceof StoreNotFoundError) {
      return new NotFoundGrpcError('store not found');
    }

    if (error instanceof StoreNameAlreadyUsedError) {
      return new AlreadyExistsGrpcError('store name already used');
    }

    if (error instanceof StorePersistenceUnavailableError) {
      return new UnavailableGrpcError('store database unavailable');
    }

    this.logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}
