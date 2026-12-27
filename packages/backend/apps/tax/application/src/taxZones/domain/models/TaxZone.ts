import { type TaxZoneArea } from './TaxZoneArea.js';

export interface TaxZone {
  areas: readonly TaxZoneArea[];
  createdAt: Date;
  id: string;
  name: string;
  storeId: string;
  updatedAt: Date;
}
