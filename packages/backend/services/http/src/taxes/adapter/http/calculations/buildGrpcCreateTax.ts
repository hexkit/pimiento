import { type TaxCreation } from '@pimiento/backend-http';
import { type CreateTax } from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_EFFECT_BY_HTTP_TAX_EFFECT } from '../data/grpcTaxEffectByHttpTaxEffect.js';
import { GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE } from '../data/grpcTaxPlaceByHttpTaxPlace.js';
import { GRPC_TAX_SCOPE_BY_HTTP_TAX_SCOPE } from '../data/grpcTaxScopeByHttpTaxScope.js';
import { buildGrpcTaxRelation } from './buildGrpcTaxRelation.js';
import { buildGrpcTaxRounding } from './buildGrpcTaxRounding.js';

export function buildGrpcCreateTax(taxCreation: TaxCreation): CreateTax {
  return {
    effect: GRPC_TAX_EFFECT_BY_HTTP_TAX_EFFECT[taxCreation.effect],
    name: taxCreation.name,
    neverIncluded: taxCreation.isNeverIncluded ?? false,
    place: GRPC_TAX_PLACE_BY_HTTP_TAX_PLACE[taxCreation.place],
    relations: (taxCreation.relations ?? []).map(buildGrpcTaxRelation),
    rounding: buildGrpcTaxRounding(taxCreation.rounding),
    scope: GRPC_TAX_SCOPE_BY_HTTP_TAX_SCOPE[taxCreation.scope],
    taxZoneId: taxCreation.taxZoneId,
  };
}
