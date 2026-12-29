import { type TaxUpdate } from '@pimiento/backend-http';
import { type Tax, type UpdateTaxRequest } from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_EFFECT_BY_HTTP_TAX_EFFECT } from '../data/grpcTaxEffectByHttpTaxEffect.js';
import { GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE } from '../data/grpcTaxPlaceByHttpTaxPlace.js';
import { buildGrpcTaxRelation } from './buildGrpcTaxRelation.js';
import { buildGrpcTaxRounding } from './buildGrpcTaxRounding.js';

export function buildGrpcUpdateTaxRequest(
  tax: Pick<Tax, 'id' | 'storeId'>,
  taxUpdate: TaxUpdate,
): UpdateTaxRequest {
  return {
    effect:
      taxUpdate.effect === undefined
        ? undefined
        : GRPC_TAX_EFFECT_BY_HTTP_TAX_EFFECT[taxUpdate.effect],
    id: tax.id,
    name: taxUpdate.name,
    neverIncluded: taxUpdate.isNeverIncluded,
    place:
      taxUpdate.place === undefined
        ? undefined
        : GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE[taxUpdate.place],
    relations:
      taxUpdate.relations === undefined
        ? undefined
        : { values: taxUpdate.relations.map(buildGrpcTaxRelation) },
    rounding:
      taxUpdate.rounding === undefined
        ? undefined
        : buildGrpcTaxRounding(taxUpdate.rounding),
    storeId: tax.storeId,
    taxZoneId: taxUpdate.taxZoneId,
  };
}
