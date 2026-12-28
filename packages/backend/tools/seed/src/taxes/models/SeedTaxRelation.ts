import { type TaxRelationKind } from '@pimiento/backend-tax-grpc';

export interface SeedTaxRelation {
  kind: TaxRelationKind;
  relatedTaxName: string;
}
