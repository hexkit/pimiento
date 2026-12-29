import { type TaxRelationCreation } from '@pimiento/backend-http';
import { type TaxRelation } from '@pimiento/backend-tax-grpc';

import { GRPC_TAX_RELATION_KIND_BY_HTTP_TAX_RELATION_KIND } from '../data/grpcTaxRelationKindByHttpTaxRelationKind.js';
import { buildGrpcTaxCondition } from './buildGrpcTaxCondition.js';

export function buildGrpcTaxRelation(
  relation: TaxRelationCreation,
): TaxRelation {
  return {
    conditions: relation.conditions.map(buildGrpcTaxCondition),
    kind: GRPC_TAX_RELATION_KIND_BY_HTTP_TAX_RELATION_KIND[relation.kind],
    relatedTaxId: relation.relatedTaxId,
  };
}
