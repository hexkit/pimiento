import { type TaxZoneArea } from '../../domain/models/TaxZoneArea.js';

export interface TaxZoneToCreate {
  areas: readonly TaxZoneArea[];
  name: string;
}
