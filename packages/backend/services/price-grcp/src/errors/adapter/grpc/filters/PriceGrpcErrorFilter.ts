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
  CurrencyCodeAlreadyUsedError,
  CurrencyInUseError,
  CurrencyInvalidError,
  CurrencyNotFoundError,
  CurrencySymbolAlreadyUsedError,
  PriceInvalidError,
  PriceSetNotFoundError,
  PriceSetPersistenceUnavailableError,
} from '@pimiento/backend-price-application';
import {
  priceErrorDomain,
  PriceErrorReason,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

interface ReasonedFailure {
  code: Exclude<GrpcStatusCode, GrpcStatusCode.OK>;
  details: string;
  errorType: { is(value: unknown): boolean };
  reason: PriceErrorReason;
}

const REASONED_FAILURES: readonly ReasonedFailure[] = [
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid currency',
    errorType: CurrencyInvalidError,
    reason: PriceErrorReason.INVALID_CURRENCY,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'currency code already used',
    errorType: CurrencyCodeAlreadyUsedError,
    reason: PriceErrorReason.CURRENCY_CODE_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'currency symbol already used',
    errorType: CurrencySymbolAlreadyUsedError,
    reason: PriceErrorReason.CURRENCY_SYMBOL_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'currency not found',
    errorType: CurrencyNotFoundError,
    reason: PriceErrorReason.CURRENCY_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'currency in use',
    errorType: CurrencyInUseError,
    reason: PriceErrorReason.CURRENCY_IN_USE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid price',
    errorType: PriceInvalidError,
    reason: PriceErrorReason.INVALID_PRICE,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'price set not found',
    errorType: PriceSetNotFoundError,
    reason: PriceErrorReason.PRICE_SET_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'price database unavailable',
    errorType: PriceSetPersistenceUnavailableError,
    reason: PriceErrorReason.PRICE_DATABASE_UNAVAILABLE,
  },
];

@CatchError()
export class PriceGrpcErrorFilter implements ErrorFilter {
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
    const failure: ReasonedFailure | undefined = REASONED_FAILURES.find(
      (reasonedFailure: ReasonedFailure): boolean =>
        reasonedFailure.errorType.is(error),
    );

    if (failure !== undefined) {
      return new GrpcError(
        failure.code,
        failure.details,
        undefined,
        buildGrpcErrorMetadata(failure.code, failure.details, {
          domain: priceErrorDomain,
          reason: failure.reason,
        }),
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}
