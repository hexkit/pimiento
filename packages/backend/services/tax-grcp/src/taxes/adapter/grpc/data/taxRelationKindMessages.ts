import { TaxRelationKind } from '@pimiento/backend-tax-application';
import { TaxRelationKind as TaxRelationKindMessage } from '@pimiento/backend-tax-grpc';

export const TAX_RELATION_KIND_MESSAGES: Readonly<
  Record<TaxRelationKind, TaxRelationKindMessage>
> = {
  [TaxRelationKind.baseIncludes]:
    TaxRelationKindMessage.TAX_RELATION_KIND_BASE_INCLUDES,
  [TaxRelationKind.baseIs]: TaxRelationKindMessage.TAX_RELATION_KIND_BASE_IS,
  [TaxRelationKind.credits]: TaxRelationKindMessage.TAX_RELATION_KIND_CREDITS,
  [TaxRelationKind.replaces]: TaxRelationKindMessage.TAX_RELATION_KIND_REPLACES,
};
