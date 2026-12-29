import { type TaxRelationKind as HttpTaxRelationKind } from '@pimiento/backend-http';
import { TaxRelationKind } from '@pimiento/backend-tax-grpc';

export const GRPC_TAX_RELATION_KIND_BY_HTTP_TAX_RELATION_KIND: Readonly<
  Record<HttpTaxRelationKind, TaxRelationKind>
> = {
  'base-includes': TaxRelationKind.TAX_RELATION_KIND_BASE_INCLUDES,
  'base-is': TaxRelationKind.TAX_RELATION_KIND_BASE_IS,
  credits: TaxRelationKind.TAX_RELATION_KIND_CREDITS,
  replaces: TaxRelationKind.TAX_RELATION_KIND_REPLACES,
};
