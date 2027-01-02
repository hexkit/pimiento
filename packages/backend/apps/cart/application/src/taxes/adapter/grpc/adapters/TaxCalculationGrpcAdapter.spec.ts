import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { Metadata, type ServiceError, status } from '@grpc/grpc-js';
import { type Logger } from '@inversifyjs/logger';
import { buildGrpcErrorMetadata } from '@pimiento/backend-grpc';
import {
  type CalculateTaxesRequest,
  type TaxCalculationServiceClient,
  taxErrorDomain,
  TaxErrorReason,
  TaxPlace,
} from '@pimiento/backend-tax-grpc';

import { TaxableOrderFixtures } from '../../../application/fixtures/TaxableOrderFixtures.js';
import { TaxServiceUnavailableError } from '../../../application/models/TaxServiceUnavailableError.js';
import { TaxCalculationType } from '../../../domain/models/TaxCalculationType.js';
import { buildCalculateTaxesRequest } from '../calculations/buildCalculateTaxesRequest.js';
import { buildTaxCalculation } from '../calculations/buildTaxCalculation.js';
import { CalculateTaxesResponseFixtures } from '../fixtures/CalculateTaxesResponseFixtures.js';
import { TaxCalculationGrpcAdapter } from './TaxCalculationGrpcAdapter.js';

const NOW_FIXTURE: Date = new Date('2026-12-31T10:00:00.000Z');
const DEADLINE_FIXTURE: Date = new Date('2026-12-31T10:00:04.000Z');

type UnaryCallback = (error: ServiceError | null, response?: unknown) => void;

function answer(
  error: ServiceError | null,
  response?: unknown,
  tookMilliseconds: number = 0,
): (
  request: unknown,
  metadata: unknown,
  options: unknown,
  callback: UnaryCallback,
) => object {
  return (
    _request: unknown,
    _metadata: unknown,
    _options: unknown,
    callback: UnaryCallback,
  ): object => {
    vitest.advanceTimersByTime(tookMilliseconds);
    callback(error, response);

    return {};
  };
}

function buildServiceError(
  code: status,
  errorInfo?: { domain: string; reason: string },
): ServiceError {
  const metadata: Metadata = new Metadata();

  if (errorInfo !== undefined) {
    for (const [key, value] of Object.entries(
      buildGrpcErrorMetadata(status.UNKNOWN, 'call failed', errorInfo),
    )) {
      metadata.set(key, value);
    }
  }

  return Object.assign(new Error('call failed'), {
    code,
    details: 'call failed',
    metadata,
  });
}

describe(TaxCalculationGrpcAdapter, () => {
  let calculateMock: ReturnType<typeof vitest.fn>;
  let loggerMock: Mocked<Pick<Logger, 'warn'>>;
  let taxCalculationGrpcAdapter: TaxCalculationGrpcAdapter;

  function readRequests(): unknown[] {
    return calculateMock.mock.calls.map(
      ([request]: unknown[]): unknown => request,
    );
  }

  function readDeadlines(): unknown[] {
    return calculateMock.mock.calls.map(
      ([, , options]: unknown[]): unknown =>
        (options as { deadline: unknown }).deadline,
    );
  }

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_FIXTURE });

    calculateMock = vitest.fn();
    loggerMock = { warn: vitest.fn() };
    taxCalculationGrpcAdapter = new TaxCalculationGrpcAdapter(
      { calculate: calculateMock } as unknown as TaxCalculationServiceClient,
      loggerMock as Partial<Logger> as Logger,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.calculate', () => {
    describe('having an order whose taxes need nothing else', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          calculateMock.mockImplementationOnce(
            answer(null, CalculateTaxesResponseFixtures.any),
          );
          result = await taxCalculationGrpcAdapter.calculate(
            TaxableOrderFixtures.any,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask once', () => {
          expect(readRequests()).toStrictEqual([
            buildCalculateTaxesRequest(TaxableOrderFixtures.any, []),
          ]);
        });

        it('should return the taxes', () => {
          expect(result).toStrictEqual(
            buildTaxCalculation(CalculateTaxesResponseFixtures.any),
          );
        });
      });
    });

    describe('having tax requirements that show up in two answers', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          calculateMock
            .mockImplementationOnce(
              answer(
                null,
                CalculateTaxesResponseFixtures.withTaxRequirements(
                  'first',
                  'second',
                ),
              ),
            )
            .mockImplementationOnce(
              answer(
                null,
                CalculateTaxesResponseFixtures.withTaxRequirements('third'),
              ),
            )
            .mockImplementationOnce(
              answer(null, CalculateTaxesResponseFixtures.any),
            );
          result = await taxCalculationGrpcAdapter.calculate(
            TaxableOrderFixtures.any,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask again with every one of them as not met', () => {
          expect(readRequests()).toStrictEqual(
            [[], ['first', 'second'], ['first', 'second', 'third']].map(
              (ids: string[]): CalculateTaxesRequest =>
                buildCalculateTaxesRequest(TaxableOrderFixtures.any, ids),
            ),
          );
        });

        it('should return the taxes', () => {
          expect(result).toStrictEqual(
            buildTaxCalculation(CalculateTaxesResponseFixtures.any),
          );
        });
      });
    });

    describe('having other tax requirements in every answer', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          for (const id of ['first', 'second', 'third']) {
            calculateMock.mockImplementationOnce(
              answer(
                null,
                CalculateTaxesResponseFixtures.withTaxRequirements(id),
              ),
            );
          }

          result = await taxCalculationGrpcAdapter.calculate(
            TaxableOrderFixtures.any,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should ask three times', () => {
          expect(calculateMock).toHaveBeenCalledTimes(3);
        });

        it('should not know the taxes', () => {
          expect(result).toStrictEqual({ type: TaxCalculationType.unknown });
        });
      });
    });

    describe('having a shipping address without the field that decides', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          calculateMock.mockImplementationOnce(
            answer(
              null,
              CalculateTaxesResponseFixtures.withMissingInputs([
                CalculateTaxesResponseFixtures.buildMissingAddressField(
                  TaxPlace.TAX_PLACE_DESTINATION,
                ),
              ]),
            ),
          );
          result = await taxCalculationGrpcAdapter.calculate(
            TaxableOrderFixtures.any,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should say that the address is incomplete', () => {
          expect(result).toStrictEqual({
            type: TaxCalculationType.addressIncomplete,
          });
        });
      });
    });

    describe.each<[string, status]>([
      ['INVALID_TAXABLE_ORDER', status.INVALID_ARGUMENT],
      ['TAX_CLASS_NOT_FOUND', status.NOT_FOUND],
      ['TAX_CURRENCY_MISMATCH', status.FAILED_PRECONDITION],
      ['TAX_REQUIREMENT_NOT_FOUND', status.NOT_FOUND],
    ])('having a call that fails with %s', (reason: string, code: status) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          calculateMock.mockImplementationOnce(
            answer(buildServiceError(code, { domain: taxErrorDomain, reason })),
          );
          result = await taxCalculationGrpcAdapter.calculate(
            TaxableOrderFixtures.any,
            DEADLINE_FIXTURE,
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should log the reason with the store', () => {
          expect(loggerMock.warn).toHaveBeenCalledExactlyOnceWith(
            `The taxes of store store cannot be calculated: ${reason}`,
          );
        });

        it('should not know the taxes', () => {
          expect(result).toStrictEqual({ type: TaxCalculationType.unknown });
        });
      });
    });

    describe.each<[string, ServiceError]>([
      [
        'the database of the tax service down',
        buildServiceError(status.UNAVAILABLE, {
          domain: taxErrorDomain,
          reason: TaxErrorReason[TaxErrorReason.TAX_DATABASE_UNAVAILABLE],
        }),
      ],
      ['no tax service', buildServiceError(status.UNAVAILABLE)],
      [
        'a reason of another service',
        buildServiceError(status.NOT_FOUND, {
          domain: 'cart.cart.v1',
          reason: 'TAX_CLASS_NOT_FOUND',
        }),
      ],
    ])('having %s', (_: string, errorFixture: ServiceError) => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          calculateMock.mockImplementationOnce(answer(errorFixture));
          try {
            await taxCalculationGrpcAdapter.calculate(
              TaxableOrderFixtures.any,
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a TaxServiceUnavailableError', () => {
          expect(TaxServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a deadline that passes between two calls', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          calculateMock
            .mockImplementationOnce(
              answer(
                null,
                CalculateTaxesResponseFixtures.withTaxRequirements(
                  'requirement',
                ),
                5000,
              ),
            )
            .mockImplementationOnce(
              answer(buildServiceError(status.DEADLINE_EXCEEDED)),
            );
          try {
            await taxCalculationGrpcAdapter.calculate(
              TaxableOrderFixtures.any,
              DEADLINE_FIXTURE,
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
          vitest.setSystemTime(NOW_FIXTURE);
        });

        it('should give the second call no time', () => {
          expect(readDeadlines()).toStrictEqual([
            DEADLINE_FIXTURE.getTime(),
            NOW_FIXTURE.getTime() + 5000,
          ]);
        });

        it('should throw a TaxServiceUnavailableError', () => {
          expect(TaxServiceUnavailableError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
