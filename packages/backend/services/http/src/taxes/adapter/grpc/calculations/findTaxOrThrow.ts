import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindOneTaxResponse,
  type Tax,
  type TaxServiceClient,
} from '@pimiento/backend-tax-grpc';

import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { TAX_GRPC_TIMEOUT_MILLISECONDS } from '../data/taxGrpcTimeoutMilliseconds.js';

export async function findTaxOrThrow(
  taxServiceClient: TaxServiceClient,
  storeId: string,
  taxId: string,
): Promise<Tax> {
  const response: FindOneTaxResponse = await callGrpcUnary(
    taxServiceClient.findOne.bind(taxServiceClient),
    { filters: { ids: [taxId], storeIds: [storeId], taxZoneIds: [] } },
    TAX_GRPC_TIMEOUT_MILLISECONDS,
  );

  if (response.tax === undefined) {
    throw new ProblemError('tax-not-found');
  }

  return response.tax;
}
