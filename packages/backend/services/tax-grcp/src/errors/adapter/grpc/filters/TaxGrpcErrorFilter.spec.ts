import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import {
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
import { TaxErrorReason } from '@pimiento/backend-tax-grpc';

import { TaxGrpcErrorFilter } from './TaxGrpcErrorFilter.js';

describe(TaxGrpcErrorFilter, () => {
  let loggerMock: Mocked<Pick<Logger, 'error'>>;
  let taxGrpcErrorFilter: TaxGrpcErrorFilter;

  beforeAll(() => {
    loggerMock = {
      error: vitest.fn(),
    };

    taxGrpcErrorFilter = new TaxGrpcErrorFilter(
      loggerMock as unknown as Logger,
    );
  });

  describe('.catch', () => {
    describe.each<
      [
        string,
        Error,
        Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        string,
        TaxErrorReason,
      ]
    >([
      [
        'a TaxClassInvalidError',
        new TaxClassInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid tax class',
        TaxErrorReason.INVALID_TAX_CLASS,
      ],
      [
        'a TaxClassNameAlreadyUsedError',
        new TaxClassNameAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'tax class name already used',
        TaxErrorReason.TAX_CLASS_NAME_ALREADY_USED,
      ],
      [
        'a TaxClassNotFoundError',
        new TaxClassNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'tax class not found',
        TaxErrorReason.TAX_CLASS_NOT_FOUND,
      ],
      [
        'a TaxClassInUseError',
        new TaxClassInUseError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'tax class in use',
        TaxErrorReason.TAX_CLASS_IN_USE,
      ],
      [
        'a TaxZoneInvalidError',
        new TaxZoneInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid tax zone',
        TaxErrorReason.INVALID_TAX_ZONE,
      ],
      [
        'a TaxZoneNotFoundError',
        new TaxZoneNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'tax zone not found',
        TaxErrorReason.TAX_ZONE_NOT_FOUND,
      ],
      [
        'a TaxZoneInUseError',
        new TaxZoneInUseError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'tax zone in use',
        TaxErrorReason.TAX_ZONE_IN_USE,
      ],
      [
        'a TaxInvalidError',
        new TaxInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid tax',
        TaxErrorReason.INVALID_TAX,
      ],
      [
        'a TaxRelationCycleError',
        new TaxRelationCycleError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'tax relation cycle',
        TaxErrorReason.TAX_RELATION_CYCLE,
      ],
      [
        'a TaxNotFoundError',
        new TaxNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'tax not found',
        TaxErrorReason.TAX_NOT_FOUND,
      ],
      [
        'a TaxInUseError',
        new TaxInUseError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'tax in use',
        TaxErrorReason.TAX_IN_USE,
      ],
      [
        'a TaxRuleInvalidError',
        new TaxRuleInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid tax rule',
        TaxErrorReason.INVALID_TAX_RULE,
      ],
      [
        'a TaxRuleRankAlreadyUsedError',
        new TaxRuleRankAlreadyUsedError(),
        GrpcStatusCode.ALREADY_EXISTS,
        'tax rule rank already used',
        TaxErrorReason.TAX_RULE_RANK_ALREADY_USED,
      ],
      [
        'a TaxRuleNotFoundError',
        new TaxRuleNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'tax rule not found',
        TaxErrorReason.TAX_RULE_NOT_FOUND,
      ],
      [
        'a TaxRequirementInvalidError',
        new TaxRequirementInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid tax requirement',
        TaxErrorReason.INVALID_TAX_REQUIREMENT,
      ],
      [
        'a TaxRequirementNotFoundError',
        new TaxRequirementNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'tax requirement not found',
        TaxErrorReason.TAX_REQUIREMENT_NOT_FOUND,
      ],
      [
        'a TaxRequirementInUseError',
        new TaxRequirementInUseError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'tax requirement in use',
        TaxErrorReason.TAX_REQUIREMENT_IN_USE,
      ],
      [
        'a TaxFindQueryInvalidError',
        new TaxFindQueryInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid tax query',
        TaxErrorReason.INVALID_TAX_QUERY,
      ],
      [
        'a TaxableOrderInvalidError',
        new TaxableOrderInvalidError(),
        GrpcStatusCode.INVALID_ARGUMENT,
        'invalid taxable order',
        TaxErrorReason.INVALID_TAXABLE_ORDER,
      ],
      [
        'a TaxCurrencyMismatchError',
        new TaxCurrencyMismatchError(),
        GrpcStatusCode.FAILED_PRECONDITION,
        'tax currency mismatch',
        TaxErrorReason.TAX_CURRENCY_MISMATCH,
      ],
      [
        'a StoreNotFoundError',
        new StoreNotFoundError(),
        GrpcStatusCode.NOT_FOUND,
        'store not found',
        TaxErrorReason.STORE_NOT_FOUND,
      ],
      [
        'a StoreDirectoryUnavailableError',
        new StoreDirectoryUnavailableError(),
        GrpcStatusCode.UNAVAILABLE,
        'store directory unavailable',
        TaxErrorReason.STORE_DIRECTORY_UNAVAILABLE,
      ],
      [
        'a TaxPersistenceUnavailableError',
        new TaxPersistenceUnavailableError(),
        GrpcStatusCode.UNAVAILABLE,
        'tax database unavailable',
        TaxErrorReason.TAX_DATABASE_UNAVAILABLE,
      ],
      [
        'a StoreEntityRefPersistenceUnavailableError',
        new StoreEntityRefPersistenceUnavailableError(),
        GrpcStatusCode.UNAVAILABLE,
        'tax database unavailable',
        TaxErrorReason.TAX_DATABASE_UNAVAILABLE,
      ],
    ])(
      'having %s',
      (
        _: string,
        errorFixture: Error,
        expectedCode: Exclude<GrpcStatusCode, GrpcStatusCode.OK>,
        expectedDetails: string,
        expectedReason: TaxErrorReason,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              taxGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not log', () => {
            expect(loggerMock.error).not.toHaveBeenCalled();
          });

          it('should throw a gRPC error with the tax error reason', () => {
            expect(result).toBeInstanceOf(GrpcError);
            expect(result).toMatchObject({
              code: expectedCode,
              details: expectedDetails,
              metadata: buildGrpcErrorMetadata(expectedCode, expectedDetails, {
                domain: 'tax.tax.v1',
                reason: expectedReason,
              }),
            });
          });
        });
      },
    );

    describe.each<[string, unknown, string]>([
      [
        'an unexpected Error',
        Object.assign(new Error('boom'), { stack: 'Error: boom\n    at x' }),
        'Unexpected failure: Error: boom\n    at x',
      ],
      ['a thrown string', 'boom', 'Unexpected failure: boom'],
    ])(
      'having %s',
      (_: string, errorFixture: unknown, expectedLogMessage: string) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              taxGrpcErrorFilter.catch(errorFixture);
            } catch (error: unknown) {
              result = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should log the cause', () => {
            expect(loggerMock.error).toHaveBeenCalledExactlyOnceWith(
              expectedLogMessage,
            );
          });

          it('should throw an internal gRPC error without the cause details', () => {
            expect(result).toBeInstanceOf(InternalGrpcError);
            expect(result).toMatchObject({
              details: 'internal error',
              metadata: undefined,
            });
          });
        });
      },
    );
  });
});
