import { type TaxBuyerKind } from '../../../taxConditions/domain/models/TaxBuyerKind.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { type TaxAttributes } from './TaxAttributes.js';

export interface TaxBuyer {
  address: TaxAddress;
  attributes: TaxAttributes;
  kind: TaxBuyerKind | null;
}
