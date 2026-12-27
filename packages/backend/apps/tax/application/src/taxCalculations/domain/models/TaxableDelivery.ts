import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { type TaxableShippingCharge } from './TaxableShippingCharge.js';

export interface TaxableDelivery {
  charges: readonly TaxableShippingCharge[];
  destination: TaxAddress;
  id: string;
  origin: TaxAddress;
}
