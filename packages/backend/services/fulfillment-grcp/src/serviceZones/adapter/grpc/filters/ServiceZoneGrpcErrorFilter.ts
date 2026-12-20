import 'reflect-metadata';

import {
  CatchError,
  type ErrorFilter,
  GrpcError,
  GrpcStatusCode,
  InternalGrpcError,
} from '@inversifyjs/grpc-core';
import { type Logger } from '@inversifyjs/logger';
import { FulfillmentSetNotFoundError } from '@pimiento/backend-fulfillment-application';
import {
  serviceZoneErrorDomain,
  ServiceZoneErrorReason,
} from '@pimiento/backend-fulfillment-service-zone-grpc';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

@CatchError()
export class ServiceZoneGrpcErrorFilter implements ErrorFilter {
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

  #describe(error: unknown): string {
    return error instanceof Error
      ? (error.stack ?? error.message)
      : String(error);
  }

  #toGrpcError(error: unknown): GrpcError {
    if (FulfillmentSetNotFoundError.is(error)) {
      const code: GrpcStatusCode.NOT_FOUND = GrpcStatusCode.NOT_FOUND;
      const details: string = 'fulfillment set not found';

      return new GrpcError(
        code,
        details,
        undefined,
        buildGrpcErrorMetadata(code, details, {
          domain: serviceZoneErrorDomain,
          reason: ServiceZoneErrorReason.FULFILLMENT_SET_NOT_FOUND,
        }),
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}
