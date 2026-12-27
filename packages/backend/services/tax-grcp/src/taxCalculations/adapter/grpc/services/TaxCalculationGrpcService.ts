import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import {
  TaxCalculationInputPort,
  type TaxableOrder,
  TaxableOrderInvalidError,
} from '@pimiento/backend-tax-application';
import {
  type CalculateTaxesRequest,
  type CalculateTaxesResponse,
  TaxCalculationServiceService,
} from '@pimiento/backend-tax-grpc';
import { inject } from 'inversify';

import { TaxGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/TaxGrpcErrorFilter.js';
import { readTaxMessage } from '../../../../messages/adapter/grpc/calculations/readTaxMessage.js';
import { buildCalculateTaxesResponse } from '../calculations/buildCalculateTaxesResponse.js';
import { readTaxableOrder } from '../calculations/readTaxableOrder.js';

@Service(TaxCalculationServiceService)
@UseErrorFilter(TaxGrpcErrorFilter)
export class TaxCalculationGrpcService {
  readonly #taxCalculationInputPort: TaxCalculationInputPort;

  constructor(
    @inject(TaxCalculationInputPort)
    taxCalculationInputPort: TaxCalculationInputPort,
  ) {
    this.#taxCalculationInputPort = taxCalculationInputPort;
  }

  @RPC('calculate')
  public async calculate(call: {
    request: CalculateTaxesRequest;
  }): Promise<CalculateTaxesResponse> {
    return buildCalculateTaxesResponse(
      await this.#taxCalculationInputPort.calculate(
        call.request.storeId,
        readTaxMessage(
          (): TaxableOrder => readTaxableOrder(call.request),
          TaxableOrderInvalidError,
        ),
      ),
    );
  }
}
