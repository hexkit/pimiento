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
  StoreDirectoryUnavailableError,
  StoreEntityRefPersistenceUnavailableError,
  StoreNotFoundError,
  TaxClassInUseError,
  TaxClassInvalidError,
  TaxClassNameAlreadyUsedError,
  TaxClassNotFoundError,
  TaxCurrencyMismatchError,
  TaxFindQueryInvalidError,
  TaxInUseError,
  TaxInvalidError,
  TaxNotFoundError,
  TaxPersistenceUnavailableError,
  TaxRelationCycleError,
  TaxRequirementInUseError,
  TaxRequirementInvalidError,
  TaxRequirementNotFoundError,
  TaxRuleInvalidError,
  TaxRuleNotFoundError,
  TaxRuleRankAlreadyUsedError,
  TaxZoneInUseError,
  TaxZoneInvalidError,
  TaxZoneNotFoundError,
  TaxableOrderInvalidError,
} from '@pimiento/backend-tax-application';
import { TaxErrorReason, taxErrorDomain } from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { loggerServiceIdentifier } from '../../../../logger/application/ports/loggerServiceIdentifier.js';

interface ReasonedFailure {
  code: Exclude<GrpcStatusCode, GrpcStatusCode.OK>;
  details: string;
  errorType: { is(value: unknown): boolean };
  reason: TaxErrorReason;
}

const REASONED_FAILURES: readonly ReasonedFailure[] = [
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid tax class',
    errorType: TaxClassInvalidError,
    reason: TaxErrorReason.INVALID_TAX_CLASS,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'tax class name already used',
    errorType: TaxClassNameAlreadyUsedError,
    reason: TaxErrorReason.TAX_CLASS_NAME_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'tax class not found',
    errorType: TaxClassNotFoundError,
    reason: TaxErrorReason.TAX_CLASS_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'tax class in use',
    errorType: TaxClassInUseError,
    reason: TaxErrorReason.TAX_CLASS_IN_USE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid tax zone',
    errorType: TaxZoneInvalidError,
    reason: TaxErrorReason.INVALID_TAX_ZONE,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'tax zone not found',
    errorType: TaxZoneNotFoundError,
    reason: TaxErrorReason.TAX_ZONE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'tax zone in use',
    errorType: TaxZoneInUseError,
    reason: TaxErrorReason.TAX_ZONE_IN_USE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid tax',
    errorType: TaxInvalidError,
    reason: TaxErrorReason.INVALID_TAX,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'tax relation cycle',
    errorType: TaxRelationCycleError,
    reason: TaxErrorReason.TAX_RELATION_CYCLE,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'tax not found',
    errorType: TaxNotFoundError,
    reason: TaxErrorReason.TAX_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'tax in use',
    errorType: TaxInUseError,
    reason: TaxErrorReason.TAX_IN_USE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid tax rule',
    errorType: TaxRuleInvalidError,
    reason: TaxErrorReason.INVALID_TAX_RULE,
  },
  {
    code: GrpcStatusCode.ALREADY_EXISTS,
    details: 'tax rule rank already used',
    errorType: TaxRuleRankAlreadyUsedError,
    reason: TaxErrorReason.TAX_RULE_RANK_ALREADY_USED,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'tax rule not found',
    errorType: TaxRuleNotFoundError,
    reason: TaxErrorReason.TAX_RULE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid tax requirement',
    errorType: TaxRequirementInvalidError,
    reason: TaxErrorReason.INVALID_TAX_REQUIREMENT,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'tax requirement not found',
    errorType: TaxRequirementNotFoundError,
    reason: TaxErrorReason.TAX_REQUIREMENT_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'tax requirement in use',
    errorType: TaxRequirementInUseError,
    reason: TaxErrorReason.TAX_REQUIREMENT_IN_USE,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid tax query',
    errorType: TaxFindQueryInvalidError,
    reason: TaxErrorReason.INVALID_TAX_QUERY,
  },
  {
    code: GrpcStatusCode.INVALID_ARGUMENT,
    details: 'invalid taxable order',
    errorType: TaxableOrderInvalidError,
    reason: TaxErrorReason.INVALID_TAXABLE_ORDER,
  },
  {
    code: GrpcStatusCode.FAILED_PRECONDITION,
    details: 'tax currency mismatch',
    errorType: TaxCurrencyMismatchError,
    reason: TaxErrorReason.TAX_CURRENCY_MISMATCH,
  },
  {
    code: GrpcStatusCode.NOT_FOUND,
    details: 'store not found',
    errorType: StoreNotFoundError,
    reason: TaxErrorReason.STORE_NOT_FOUND,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'store directory unavailable',
    errorType: StoreDirectoryUnavailableError,
    reason: TaxErrorReason.STORE_DIRECTORY_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'tax database unavailable',
    errorType: TaxPersistenceUnavailableError,
    reason: TaxErrorReason.TAX_DATABASE_UNAVAILABLE,
  },
  {
    code: GrpcStatusCode.UNAVAILABLE,
    details: 'tax database unavailable',
    errorType: StoreEntityRefPersistenceUnavailableError,
    reason: TaxErrorReason.TAX_DATABASE_UNAVAILABLE,
  },
];

@CatchError()
export class TaxGrpcErrorFilter implements ErrorFilter {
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
          domain: taxErrorDomain,
          reason: failure.reason,
        }),
      );
    }

    this.#logger.error(`Unexpected failure: ${this.#describe(error)}`);

    return new InternalGrpcError('internal error');
  }
}
