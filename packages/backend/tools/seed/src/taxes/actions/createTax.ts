import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type CreateManyTaxResponse,
  type Tax,
  type TaxRelation,
  TaxRoundingLevel,
  TaxRoundingMode,
  TaxScope,
} from '@pimiento/backend-tax-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { indexIds } from '../../references/calculations/indexIds.js';
import { requireReference } from '../../references/calculations/requireReference.js';
import { buildTaxRules } from '../calculations/buildTaxRules.js';
import { type SeedTax } from '../models/SeedTax.js';
import { type SeedTaxRelation } from '../models/SeedTaxRelation.js';
import { type TaxReferences } from '../models/TaxReferences.js';

/** Creates a tax with its tax rules, and answers its identifier. */
export async function createTax(
  { tax: taxClient, taxRule: taxRuleClient }: GrpcClients,
  storeId: string,
  seedTax: SeedTax,
  references: TaxReferences,
  taxIdByName: ReadonlyMap<string, string>,
): Promise<string> {
  const { taxes }: CreateManyTaxResponse = await callGrpcUnary(
    taxClient.createMany.bind(taxClient),
    {
      storeId,
      taxes: [
        {
          effect: seedTax.effect,
          name: seedTax.name,
          neverIncluded: false,
          place: seedTax.place,
          relations: seedTax.relations.map(
            ({ kind, relatedTaxName }: SeedTaxRelation): TaxRelation => ({
              conditions: [],
              kind,
              relatedTaxId: requireReference(taxIdByName, relatedTaxName),
            }),
          ),
          rounding: {
            level: TaxRoundingLevel.TAX_ROUNDING_LEVEL_ORDER,
            mode: TaxRoundingMode.TAX_ROUNDING_MODE_HALF_UP,
          },
          scope: TaxScope.TAX_SCOPE_LINE,
          taxZoneId: requireReference(
            references.zoneIdByName,
            seedTax.zoneName,
          ),
        },
      ],
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );
  const taxId: string = requireReference(
    indexIds(taxes, (tax: Tax): string => tax.name),
    seedTax.name,
  );

  await callGrpcUnary(
    taxRuleClient.createMany.bind(taxRuleClient),
    { storeId, taxRules: buildTaxRules(taxId, seedTax.rules, references) },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  return taxId;
}
