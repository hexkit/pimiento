import { type TaxPlace } from '@pimiento/backend-tax-grpc';

export interface SeedTaxPlaceCondition {
  isInZone: boolean;
  place: TaxPlace;
  zoneName: string;
}
