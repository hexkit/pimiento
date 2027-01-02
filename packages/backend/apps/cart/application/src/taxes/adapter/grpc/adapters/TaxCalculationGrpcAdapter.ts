import { type Logger } from '@inversifyjs/logger';
import {
  callGrpcUnary,
  type GrpcErrorDetails,
  isGrpcServiceError,
  readGrpcErrorDetails,
} from '@pimiento/backend-grpc';
import {
  type CalculateTaxesRequest,
  type CalculateTaxesResponse,
  type TaxCalculationServiceClient,
  taxErrorDomain,
  TaxErrorReason,
  type TaxRequirement,
} from '@pimiento/backend-tax-grpc';

import { calculateRemainingMilliseconds } from '../../../../deadlines/application/calculations/calculateRemainingMilliseconds.js';
import { TaxServiceUnavailableError } from '../../../application/models/TaxServiceUnavailableError.js';
import { type TaxCalculationOutputPort } from '../../../application/ports/TaxCalculationOutputPort.js';
import { type TaxableOrder } from '../../../domain/models/TaxableOrder.js';
import { type TaxCalculation } from '../../../domain/models/TaxCalculation.js';
import { TaxCalculationType } from '../../../domain/models/TaxCalculationType.js';
import { buildCalculateTaxesRequest } from '../calculations/buildCalculateTaxesRequest.js';
import { buildTaxCalculation } from '../calculations/buildTaxCalculation.js';

/** An answer can name tax requirements that the one before did not. */
const MAXIMUM_CALLS: number = 3;

/** What only the store can correct. */
const UNKNOWN_TAXES_REASONS: readonly (string | undefined)[] = [
  TaxErrorReason[TaxErrorReason.INVALID_TAXABLE_ORDER],
  TaxErrorReason[TaxErrorReason.TAX_CLASS_NOT_FOUND],
  TaxErrorReason[TaxErrorReason.TAX_CURRENCY_MISMATCH],
  TaxErrorReason[TaxErrorReason.TAX_REQUIREMENT_NOT_FOUND],
];

export class TaxCalculationGrpcAdapter implements TaxCalculationOutputPort {
  readonly #logger: Logger;
  readonly #taxCalculationServiceClient: TaxCalculationServiceClient;

  constructor(
    taxCalculationServiceClient: TaxCalculationServiceClient,
    logger: Logger,
  ) {
    this.#logger = logger;
    this.#taxCalculationServiceClient = taxCalculationServiceClient;
  }

  public async calculate(
    order: TaxableOrder,
    deadline: Date,
  ): Promise<TaxCalculation> {
    let response: CalculateTaxesResponse;

    try {
      response = await this.#askUntilAnswered(
        order,
        deadline,
        [],
        MAXIMUM_CALLS,
      );
    } catch (error: unknown) {
      const reason: string | undefined = this.#readReason(error);

      if (!UNKNOWN_TAXES_REASONS.includes(reason)) {
        throw new TaxServiceUnavailableError(error);
      }

      this.#logger.warn(
        `The taxes of store ${order.storeId} cannot be calculated: ${String(reason)}`,
      );

      return { type: TaxCalculationType.unknown };
    }

    return buildTaxCalculation(response);
  }

  /** Nobody has proved that they meet a tax requirement. */
  async #askUntilAnswered(
    order: TaxableOrder,
    deadline: Date,
    unmetTaxRequirementIds: readonly string[],
    remainingCalls: number,
  ): Promise<CalculateTaxesResponse> {
    const response: CalculateTaxesResponse = await callGrpcUnary<
      CalculateTaxesRequest,
      CalculateTaxesResponse
    >(
      this.#taxCalculationServiceClient.calculate.bind(
        this.#taxCalculationServiceClient,
      ),
      buildCalculateTaxesRequest(order, unmetTaxRequirementIds),
      calculateRemainingMilliseconds(deadline),
    );
    const newTaxRequirementIds: string[] = response.taxRequirements
      .map(({ id }: TaxRequirement): string => id)
      .filter((id: string): boolean => !unmetTaxRequirementIds.includes(id));

    return newTaxRequirementIds.length === 0 || remainingCalls === 1
      ? response
      : this.#askUntilAnswered(
          order,
          deadline,
          [...unmetTaxRequirementIds, ...newTaxRequirementIds],
          remainingCalls - 1,
        );
  }

  #readReason(error: unknown): string | undefined {
    const details: GrpcErrorDetails | undefined = isGrpcServiceError(error)
      ? readGrpcErrorDetails(error.metadata)
      : undefined;

    return details?.domain === taxErrorDomain ? details.reason : undefined;
  }
}
